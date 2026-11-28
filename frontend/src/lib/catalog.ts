import 'server-only';
import data from '@/data/catalog.json';
import { productImage, productImages } from './product-image';

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  brand: string;
  type: string | null;
  color: string | null;
  price: number;
  mrp: number | null;
  rating: number;
  reviews: number;
  stock: number;
  category: { id: string; name: string; slug: string };
  parent: { id: string; name: string; slug: string } | null;
  /** Slugs of every ancestor category plus the product's own category. */
  path: string[];
  seller: string;
  sellerId: string;
  createdAt: string;
  description: string;
  /** Seller-uploaded photo, when there is a real one. */
  image: string | null;
  attributes: { name: string; value: string }[];
}

export interface CategoryNode {
  id: string;
  name: string;
  slug: string;
  children: { id: string; name: string; slug: string }[];
}

/** Lightweight product shape passed to client components (cards, shelves). */
export interface ProductCardData {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  mrp: number | null;
  rating: number;
  reviews: number;
  image: string;
  category: string;
  stock: number;
}

const products = data.products as unknown as CatalogProduct[];
const categories = data.categories as unknown as CategoryNode[];
const bySlug = new Map(products.map((p) => [p.slug, p]));

export const discountOf = (p: { price: number; mrp: number | null }) =>
  p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;

export function toCard(p: CatalogProduct): ProductCardData {
  return {
    id: p.id,
    slug: p.slug,
    name: displayName(p.name),
    brand: p.brand,
    price: p.price,
    mrp: p.mrp,
    rating: p.rating,
    reviews: p.reviews,
    image: p.image ?? productImage(p.name, p.slug),
    category: p.category.name,
    stock: p.stock,
  };
}

/** "Hot Wheels Puzzle Game – Teal (HOT-3068)" -> "Hot Wheels Puzzle Game – Teal" */
export function displayName(name: string) {
  return name.replace(/\s*\([A-Z]{2,4}-\d+(-\d+)?\)\s*$/, '');
}

export const allProducts = () => products;
export const getCategories = () => categories;
export const getProduct = (slug: string) => bySlug.get(slug) ?? null;
export const getImages = (p: CatalogProduct) => (p.image ? [p.image] : productImages(p.name, p.slug));

export function findCategory(slug: string) {
  for (const top of categories) {
    if (top.slug === slug) return { node: top, parent: null as CategoryNode | null };
    const child = top.children.find((c) => c.slug === slug);
    if (child) return { node: { ...child, children: [] } as CategoryNode, parent: top };
  }
  return null;
}

export function categorySlugById(id: string | undefined) {
  if (!id) return undefined;
  for (const top of categories) {
    if (top.id === id) return top.slug;
    const child = top.children.find((c) => c.id === id);
    if (child) return child.slug;
  }
  return undefined;
}

function inCategory(p: CatalogProduct, slug: string) {
  return p.path.includes(slug);
}

// Deterministic shuffle so shelves look varied but stable across renders.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Pick `n` products, at most `perCategory` from any one category, for visual variety. */
function spread(list: CatalogProduct[], n: number, perCategory = 2) {
  const counts = new Map<string, number>();
  const out: CatalogProduct[] = [];
  for (const p of list) {
    const c = counts.get(p.category.id) ?? 0;
    if (c >= perCategory) continue;
    counts.set(p.category.id, c + 1);
    out.push(p);
    if (out.length >= n) break;
  }
  return out;
}

export function deals(n = 16) {
  const sorted = [...products].sort((a, b) => discountOf(b) - discountOf(a) || b.reviews - a.reviews);
  return spread(sorted, n, 1);
}

export function bestSellers(n = 16, categorySlug?: string) {
  const list = categorySlug ? products.filter((p) => inCategory(p, categorySlug)) : products;
  const sorted = [...list].sort((a, b) => b.reviews * b.rating - a.reviews * a.rating || hash(a.slug) - hash(b.slug));
  return categorySlug ? sorted.slice(0, n) : spread(sorted, n, 1);
}

export function newArrivals(n = 16) {
  const sorted = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || hash(a.slug) - hash(b.slug));
  return spread(sorted, n, 1);
}

export function topRated(n = 16) {
  const sorted = [...products].filter((p) => p.reviews >= 3).sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  return spread(sorted, n, 1);
}

export function inCategoryPicks(slug: string, n = 8) {
  return [...products]
    .filter((p) => inCategory(p, slug))
    .sort((a, b) => hash(a.slug) - hash(b.slug))
    .slice(0, n);
}

export function related(p: CatalogProduct, n = 12) {
  return products
    .filter((x) => x.id !== p.id && x.category.id === p.category.id)
    .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, n);
}

export function alsoBought(p: CatalogProduct, n = 12) {
  return products
    .filter((x) => x.parent?.id === p.parent?.id && x.category.id !== p.category.id)
    .sort((a, b) => hash(a.slug + p.slug) - hash(b.slug + p.slug))
    .slice(0, n);
}

// ── Search ───────────────────────────────────────────────────────────────────

export interface SearchInput {
  q?: string;
  category?: string;
  seller?: string;
  brand?: string[];
  min?: number;
  max?: number;
  rating?: number;
  discount?: number;
  inStock?: boolean;
  sort?: string;
  page?: number;
  perPage?: number;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ');

function score(p: CatalogProduct, terms: string[]) {
  const hay = norm(`${p.name} ${p.brand} ${p.category.name} ${p.parent?.name ?? ''} ${p.type ?? ''}`);
  const title = norm(p.name);
  let s = 0;
  for (const t of terms) {
    if (!hay.includes(t)) {
      // allow simple plural/singular matches ("shoes" -> "shoe")
      const stem = t.endsWith('s') ? t.slice(0, -1) : t;
      if (stem.length < 3 || !hay.includes(stem)) return 0;
      s += 1;
      continue;
    }
    s += title.includes(t) ? 3 : 1;
  }
  return s;
}

export function search(input: SearchInput) {
  const terms = input.q ? norm(input.q).split(/\s+/).filter(Boolean) : [];
  let list = products.map((p) => ({ p, s: terms.length ? score(p, terms) : 1 })).filter((x) => x.s > 0);
  if (input.category) list = list.filter((x) => inCategory(x.p, input.category!));
  if (input.seller) list = list.filter((x) => x.p.sellerId === input.seller);

  // Facets are computed before brand/price/rating filters so users can widen again.
  const brandCounts = new Map<string, number>();
  for (const { p } of list) brandCounts.set(p.brand, (brandCounts.get(p.brand) ?? 0) + 1);
  const catCounts = new Map<string, { name: string; slug: string; count: number }>();
  for (const { p } of list) {
    const c = catCounts.get(p.category.slug) ?? { name: p.category.name, slug: p.category.slug, count: 0 };
    c.count++;
    catCounts.set(p.category.slug, c);
  }

  if (input.brand?.length) list = list.filter((x) => input.brand!.includes(x.p.brand));
  if (input.min !== undefined) list = list.filter((x) => x.p.price >= input.min!);
  if (input.max !== undefined) list = list.filter((x) => x.p.price <= input.max!);
  if (input.rating) list = list.filter((x) => x.p.rating >= input.rating!);
  if (input.discount) list = list.filter((x) => discountOf(x.p) >= input.discount!);
  if (input.inStock) list = list.filter((x) => x.p.stock > 0);

  const sorters: Record<string, (a: (typeof list)[0], b: (typeof list)[0]) => number> = {
    relevance: (a, b) => b.s - a.s || b.p.reviews - a.p.reviews,
    'price-asc': (a, b) => a.p.price - b.p.price,
    'price-desc': (a, b) => b.p.price - a.p.price,
    rating: (a, b) => b.p.rating - a.p.rating || b.p.reviews - a.p.reviews,
    newest: (a, b) => b.p.createdAt.localeCompare(a.p.createdAt),
    discount: (a, b) => discountOf(b.p) - discountOf(a.p),
  };
  list.sort(sorters[input.sort ?? 'relevance'] ?? sorters.relevance);

  const perPage = input.perPage ?? 24;
  const total = list.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, input.page ?? 1), pages);
  return {
    total,
    page,
    pages,
    items: list.slice((page - 1) * perPage, page * perPage).map((x) => x.p),
    brands: [...brandCounts.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
    categories: [...catCounts.values()].sort((a, b) => b.count - a.count),
  };
}

export function sellers() {
  const map = new Map<string, { id: string; name: string; products: CatalogProduct[] }>();
  for (const p of products) {
    const e = map.get(p.sellerId) ?? { id: p.sellerId, name: p.seller, products: [] };
    e.products.push(p);
    map.set(p.sellerId, e);
  }
  return [...map.values()]
    .map((e) => {
      const rated = e.products.filter((p) => p.reviews);
      const cats = new Map<string, number>();
      for (const p of e.products) cats.set(p.category.name, (cats.get(p.category.name) ?? 0) + 1);
      return {
        id: e.id,
        name: e.name,
        count: e.products.length,
        rating: rated.length ? rated.reduce((s, p) => s + p.rating, 0) / rated.length : 0,
        reviews: rated.reduce((s, p) => s + p.reviews, 0),
        categories: [...cats.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n]) => n),
        showcase: bestSellersOf(e.products, 4),
      };
    })
    .sort((a, b) => b.count - a.count);
}

function bestSellersOf(list: CatalogProduct[], n: number) {
  return spread([...list].sort((a, b) => b.reviews * b.rating - a.reviews * a.rating), n, 1);
}

export function suggest(q: string, n = 8) {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const seen = new Set<string>();
  const out: { label: string; href: string; kind: 'category' | 'product' }[] = [];
  for (const top of categories) {
    for (const c of [top, ...top.children]) {
      if (terms.every((t) => norm(c.name).includes(t)) && !seen.has(c.slug)) {
        seen.add(c.slug);
        out.push({ label: c.name, href: `/products?category=${c.slug}`, kind: 'category' });
      }
    }
  }
  const hits = products
    .map((p) => ({ p, s: score(p, terms) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || b.p.reviews - a.p.reviews);
  for (const { p } of hits) {
    if (out.length >= n) break;
    out.push({ label: displayName(p.name), href: `/products/${p.slug}`, kind: 'product' });
  }
  return out.slice(0, n);
}
