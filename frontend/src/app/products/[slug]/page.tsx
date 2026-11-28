import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { Header } from '@/components/Header';
import { Gallery } from '@/components/store/Gallery';
import { BuyBox } from '@/components/store/BuyBox';
import { ProductCard } from '@/components/store/ProductCard';
import { Shelf, ShelfItem } from '@/components/store/Shelf';
import { Stars } from '@/components/store/Rating';
import { ProductReviews } from '@/components/store/ProductReviews';
import { RecentlyViewed, TrackView } from '@/components/store/RecentlyViewed';
import {
  alsoBought,
  bestSellers,
  discountOf,
  displayName,
  getImages,
  getProduct,
  related,
  toCard,
  type CatalogProduct,
} from '@/lib/catalog';
import { inr } from '@/lib/format';

export const revalidate = 3600;

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// Pre-render the most popular products; everything else renders on first visit and is cached.
export function generateStaticParams() {
  return bestSellers(80).map((p) => ({ slug: p.slug }));
}

/** Products added after the catalog snapshot are read from the live API. */
async function loadProduct(slug: string): Promise<CatalogProduct | null> {
  const known = getProduct(slug);
  if (known) return known;
  try {
    const res = await fetch(`${API}/products/${encodeURIComponent(slug)}`, { next: { revalidate: 600 }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    const p = await res.json();
    const attr = Object.fromEntries((p.attributes ?? []).map((a: { name: string; value: string }) => [a.name, a.value]));
    return {
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: attr.Brand ?? p.name.split(' ')[0],
      type: attr.Type ?? null,
      color: attr.Color ?? null,
      price: Number(p.price),
      mrp: p.originalPrice ? Number(p.originalPrice) : null,
      rating: 0,
      reviews: 0,
      stock: p.inventory ? p.inventory.quantity - (p.inventory.reserved ?? 0) : 0,
      category: { id: p.category.id, name: p.category.name, slug: p.category.slug },
      parent: null,
      path: [p.category.slug],
      seller: p.seller?.sellerProfile?.storeName ?? 'Nexaris Retail',
      sellerId: p.sellerId,
      createdAt: p.createdAt,
      description: p.description,
      image: p.images?.find((i: { url: string }) => !/picsum.photos/.test(i.url))?.url ?? null,
      attributes: (p.attributes ?? []).map((a: { name: string; value: string }) => ({ name: a.name, value: a.value })),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await loadProduct((await params).slug);
  if (!p) return { title: 'Product not found' };
  const image = getImages(p)[0];
  return {
    title: displayName(p.name),
    description: `${displayName(p.name)} for ${inr(p.price)}. ${p.description}`.slice(0, 160),
    openGraph: { images: [image] },
  };
}

/** Feature bullets built from the product's own attributes and category. */
function bullets(p: CatalogProduct) {
  const attr = Object.fromEntries(p.attributes.map((a) => [a.name, a.value]));
  const out = [
    `${p.brand} ${p.type ?? p.category.name}${attr.Color ? ` in ${attr.Color}` : ''}: made for everyday use with a durable, premium finish.`,
    `Genuine ${p.brand} product sold by ${p.seller}, backed by Nexaris Buyer Protection.`,
    'Free delivery on this item and easy 7-day replacement if anything is not right.',
  ];
  for (const a of p.attributes) {
    if (!['Brand', 'Type', 'Color', 'Condition'].includes(a.name)) out.push(`${a.name}: ${a.value}`);
  }
  return out;
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await loadProduct(slug);
  if (!p) notFound();

  const images = getImages(p);
  const off = discountOf(p);
  const name = displayName(p.name);
  const similar = related(p, 14);
  const others = alsoBought(p, 14);
  const specs = [
    { name: 'Brand', value: p.brand },
    ...(p.type ? [{ name: 'Product type', value: p.type }] : []),
    ...p.attributes.filter((a) => a.name !== 'Brand' && a.name !== 'Type'),
    { name: 'Model number', value: p.name.match(/\(([A-Z]{2,4}-\d+[^)]*)\)/)?.[1] ?? '—' },
    { name: 'Category', value: p.category.name },
    { name: 'Sold by', value: p.seller },
  ];

  return (
    <>
      <Header />
      <TrackView slug={p.slug} name={name} price={p.price} image={images[0]} />
      <main className="store flex-1 bg-card">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1500px] px-4 pt-3 text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link href="/" className="hover:text-link hover:underline">Home</Link></li>
            {p.parent && (
              <>
                <ChevronRight className="h-3 w-3" />
                <li><Link href={`/products?category=${p.parent.slug}`} className="hover:text-link hover:underline">{p.parent.name}</Link></li>
              </>
            )}
            <ChevronRight className="h-3 w-3" />
            <li><Link href={`/products?category=${p.category.slug}`} className="hover:text-link hover:underline">{p.category.name}</Link></li>
          </ol>
        </nav>

        <div className="mx-auto grid max-w-[1500px] grid-cols-1 gap-6 px-4 py-4 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,5fr)_minmax(260px,3fr)]">
          <Gallery images={images} alt={name} />

          <div className="min-w-0">
            <h1 className="font-display text-2xl leading-tight font-semibold text-ink sm:text-3xl">{name}</h1>
            <Link href={`/products?q=${encodeURIComponent(p.brand)}`} className="mt-1 inline-block text-sm text-link hover:text-deal hover:underline">
              Visit the {p.brand} Store
            </Link>
            {p.reviews > 0 && (
              <a href="#reviews" className="mt-1 flex items-center gap-2 text-sm">
                <span className="text-ink">{p.rating.toFixed(1)}</span>
                <Stars value={p.rating} size={16} />
                <span className="text-link hover:underline">{p.reviews} ratings</span>
              </a>
            )}
            <hr className="my-3 border-line" />

            {off >= 15 && <span className="inline-block rounded bg-deal px-2 py-1 text-xs font-semibold text-white">Limited time deal</span>}
            <div className="mt-2 flex items-baseline gap-3">
              {off > 0 && <span className="text-2xl font-light text-deal">-{off}%</span>}
              <span className="text-3xl font-medium text-ink">{inr(p.price)}</span>
            </div>
            {off > 0 && (
              <p className="text-sm text-muted">
                M.R.P.: <span className="line-through">{inr(p.mrp!)}</span>
              </p>
            )}
            <p className="mt-1 text-sm text-ink">Inclusive of all taxes</p>
            <p className="mt-1 text-sm text-ink">
              <span className="font-semibold">EMI</span> from {inr(Math.ceil(p.price / 12))}/month on a 12-month plan.
            </p>

            <hr className="my-4 border-line" />
            {p.color && (
              <p className="mb-3 text-sm text-ink">
                Colour: <span className="font-semibold">{p.color}</span>
              </p>
            )}
            <h2 className="text-base font-bold text-ink">About this item</h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-ink">
              {bullets(p).map((b) => <li key={b}>{b}</li>)}
            </ul>
          </div>

          <div className="md:col-span-2 lg:col-span-1">
            <div className="lg:sticky lg:top-28">
              <BuyBox productId={p.id} slug={p.slug} name={name} price={p.price} image={images[0]} seller={p.seller} stock={p.stock} />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-[1500px] space-y-6 px-4 pb-10">
          {others.length > 0 && (
            <div className="border-t border-line pt-6">
              <Shelf title="Customers who viewed this item also viewed">
                {others.map((x) => (
                  <ShelfItem key={x.id}><ProductCard p={toCard(x)} compact /></ShelfItem>
                ))}
              </Shelf>
            </div>
          )}

          <section className="border-t border-line pt-6">
            <h2 className="mb-3 font-display text-2xl font-semibold text-ink">Product information</h2>
            <div className="max-w-3xl overflow-hidden rounded-lg border border-line">
              <table className="w-full text-sm">
                <tbody>
                  {specs.map((s) => (
                    <tr key={s.name} className="border-b border-line last:border-0">
                      <th scope="row" className="w-2/5 bg-plate px-4 py-2.5 text-left font-semibold text-ink">{s.name}</th>
                      <td className="px-4 py-2.5 text-ink">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink">{p.description}</p>
          </section>

          {similar.length > 0 && (
            <div className="border-t border-line pt-6">
              <Shelf title="Products related to this item" href={`/products?category=${p.category.slug}`}>
                {similar.map((x) => (
                  <ShelfItem key={x.id}><ProductCard p={toCard(x)} compact /></ShelfItem>
                ))}
              </Shelf>
            </div>
          )}

          <section className="border-t border-line pt-6">
            <h2 className="mb-4 font-display text-2xl font-semibold text-ink">Customer reviews</h2>
            <ProductReviews productId={p.id} />
          </section>

          <div className="border-t border-line pt-6">
            <RecentlyViewed exclude={p.slug} />
          </div>
        </div>
      </main>
    </>
  );
}
