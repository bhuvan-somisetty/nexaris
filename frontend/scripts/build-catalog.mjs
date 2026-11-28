// Snapshot the live catalog into src/data/catalog.json so the storefront can be
// statically rendered and served from the CDN, independent of backend cold starts.
//
//   node scripts/build-catalog.mjs            (uses NEXT_PUBLIC_API_URL or the production API)
//
// If the API is unreachable the existing snapshot is kept, so builds never fail on it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const out = path.join(root, 'src', 'data', 'catalog.json');
const API = process.env.NEXT_PUBLIC_API_URL || 'https://nexaris-backend-p35i.onrender.com/api';

async function fetchJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(180_000) });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

function main(products, categories) {
  // Categories nest up to three levels (Fashion > Women's Fashion > Sarees).
  // Every product records its top-level department and the slugs of all ancestors.
  const parentOf = new Map();
  const pathOf = new Map();
  const walk = (node, top, path) => {
    parentOf.set(node.id, top === node ? null : { id: top.id, name: top.name, slug: top.slug });
    pathOf.set(node.id, [...path, node.slug]);
    for (const child of node.children ?? []) walk(child, top, [...path, node.slug]);
  };
  for (const top of categories) walk(top, top, []);
  const descendants = (node) => (node.children ?? []).flatMap((c) => [c, ...descendants(c)]);

  const items = products
    .filter((p) => p.status === 'PUBLISHED')
    .map((p) => {
      const attr = Object.fromEntries((p.attributes ?? []).map((a) => [a.name, a.value]));
      const reviews = (p.reviews ?? []).filter((r) => r.status === 'PUBLISHED' || r.status === undefined);
      const rating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
      const parent = parentOf.get(p.category.id) ?? null;
      return {
        id: p.id,
        slug: p.slug,
        name: p.name,
        brand: attr.Brand ?? p.name.split(' ')[0],
        type: attr.Type ?? null,
        color: attr.Color ?? null,
        price: Number(p.price),
        mrp: p.originalPrice ? Number(p.originalPrice) : null,
        rating: Math.round(rating * 10) / 10,
        reviews: reviews.length,
        stock: p.inventory ? p.inventory.quantity - (p.inventory.reserved ?? 0) : 0,
        category: { id: p.category.id, name: p.category.name, slug: p.category.slug },
        parent,
        path: pathOf.get(p.category.id) ?? [p.category.slug],
        seller: p.seller?.sellerProfile?.storeName ?? 'Nexaris Retail',
        sellerId: p.sellerId,
        createdAt: p.createdAt,
        description: p.description,
        // Seller-uploaded photos are kept; the seed's random placeholders are replaced by matching stock photos.
        image: [p.images?.find((i) => i.isMain), ...(p.images ?? [])].find((i) => i?.url && !/picsum.photos/.test(i.url))?.url ?? null,
        attributes: (p.attributes ?? []).map((a) => ({ name: a.name, value: a.value })),
      };
    });

  const tree = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    children: descendants(c).map((k) => ({ id: k.id, name: k.name, slug: k.slug })),
  }));

  return { generatedAt: new Date().toISOString(), categories: tree, products: items };
}

try {
  const [search, categories] = await Promise.all([
    fetchJson(`${API}/search?limit=5000`),
    fetchJson(`${API}/categories`),
  ]);
  const data = main(search.products.map((r) => r.product), categories);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(data));
  console.log(`catalog: ${data.products.length} products, ${data.categories.length} categories`);
} catch (err) {
  if (!fs.existsSync(out)) throw err;
  console.warn(`catalog: API unavailable (${err.message}); keeping existing snapshot`);
}
