import Link from 'next/link';
import { Suspense } from 'react';
import { Check, ChevronLeft, ChevronRight, SearchX, SlidersHorizontal } from 'lucide-react';
import { categorySlugById, findCategory, getCategories, search, toCard, type SearchInput } from '@/lib/catalog';
import { inr } from '@/lib/format';
import { ProductCard } from './ProductCard';
import { SortSelect } from './SortSelect';
import { Stars } from './Rating';

export type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const num = (v: string | string[] | undefined) => {
  const n = Number(one(v));
  return Number.isFinite(n) && one(v) !== undefined && one(v) !== '' ? n : undefined;
};

export function parseParams(sp: Params): SearchInput {
  return {
    q: one(sp.q)?.trim() || undefined,
    // `categoryId` is what older links (and the backend) use.
    category: one(sp.category) || categorySlugById(one(sp.categoryId)) || undefined,
    seller: one(sp.seller) || undefined,
    brand: one(sp.brand)?.split(',').filter(Boolean),
    min: num(sp.min),
    max: num(sp.max),
    rating: num(sp.rating),
    discount: num(sp.discount),
    inStock: one(sp.instock) === '1',
    sort: one(sp.sort),
    page: num(sp.page),
  };
}

const PRICE_BANDS: [number | undefined, number | undefined, string][] = [
  [undefined, 500, 'Under ₹500'],
  [500, 1000, '₹500 – ₹1,000'],
  [1000, 5000, '₹1,000 – ₹5,000'],
  [5000, 20000, '₹5,000 – ₹20,000'],
  [20000, undefined, 'Over ₹20,000'],
];

export function Listing({ params, basePath = '/products', heading }: { params: Params; basePath?: string; heading?: string }) {
  const input = parseParams(params);
  const result = search({ ...input, perPage: 24 });
  const cat = input.category ? findCategory(input.category) : null;

  const href = (changes: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      const val = one(v);
      if (val) sp.set(k, val);
    }
    for (const [k, v] of Object.entries(changes)) {
      if (v === undefined || v === '') sp.delete(k);
      else sp.set(k, v);
    }
    if (!('page' in changes)) sp.delete('page');
    const s = sp.toString();
    return `${basePath}${s ? `?${s}` : ''}`;
  };

  const toggleBrand = (b: string) => {
    const set = new Set(input.brand ?? []);
    if (set.has(b)) set.delete(b);
    else set.add(b);
    return href({ brand: [...set].join(',') || undefined });
  };

  const from = result.total ? (result.page - 1) * 24 + 1 : 0;
  const to = Math.min(result.page * 24, result.total);
  const title = heading ?? (input.q ? `"${input.q}"` : cat?.node.name ?? (input.seller && result.items[0]?.seller) ?? 'All products');
  const activeFilters = [input.brand?.length, input.min ?? input.max, input.rating, input.discount, input.inStock].some(Boolean);

  const filters = (
    <div className="space-y-6 text-sm">
      <div>
        <h3 className="mb-2 font-bold text-ink">Department</h3>
        <ul className="space-y-1.5">
          {cat ? (
            <>
              <li>
                <Link href={href({ category: cat.parent?.slug })} className="inline-flex items-center gap-1 text-ink hover:text-buy-hover">
                  <ChevronLeft className="h-3.5 w-3.5" /> {cat.parent ? cat.parent.name : 'Any department'}
                </Link>
              </li>
              <li className="pl-4 font-semibold text-ink">{cat.node.name}</li>
              {cat.node.children
                .filter((c) => result.categories.some((r) => r.slug === c.slug))
                .map((c) => (
                  <li key={c.slug} className="pl-6">
                    <Link href={href({ category: c.slug })} className="text-ink hover:text-buy-hover">{c.name}</Link>
                  </li>
                ))}
            </>
          ) : (
            (input.q ? result.categories.slice(0, 12).map((c) => ({ slug: c.slug, name: c.name, count: c.count })) : getCategories().map((c) => ({ slug: c.slug, name: c.name, count: 0 }))).map((c) => (
              <li key={c.slug}>
                <Link href={href({ category: c.slug })} className="text-ink hover:text-buy-hover">
                  {c.name}
                  {c.count ? <span className="text-muted"> ({c.count})</span> : null}
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-bold text-ink">Customer reviews</h3>
        <ul className="space-y-1.5">
          {[4, 3].map((r) => (
            <li key={r}>
              <Link href={href({ rating: input.rating === r ? undefined : String(r) })} className={`inline-flex items-center gap-1.5 hover:text-buy-hover ${input.rating === r ? 'font-bold' : ''}`}>
                <Stars value={r} size={15} /> <span>&amp; Up</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-bold text-ink">Brands</h3>
        <ul className="space-y-1.5">
          {result.brands.slice(0, 12).map((b) => {
            const on = input.brand?.includes(b.name);
            return (
              <li key={b.name}>
                <Link href={toggleBrand(b.name)} className="flex items-center gap-2 text-ink hover:text-buy-hover" aria-pressed={on}>
                  <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${on ? 'border-link bg-link' : 'border-gray-400 bg-white'}`}>
                    {on && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                  </span>
                  {b.name} <span className="text-muted">({b.count})</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-bold text-ink">Price</h3>
        <ul className="space-y-1.5">
          {PRICE_BANDS.map(([min, max, label]) => {
            const on = input.min === min && input.max === max;
            return (
              <li key={label}>
                <Link href={on ? href({ min: undefined, max: undefined }) : href({ min: min?.toString(), max: max?.toString() })} className={`text-ink hover:text-buy-hover ${on ? 'font-bold' : ''}`}>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <form action={basePath} className="mt-2 flex items-center gap-1.5">
          {Object.entries(params)
            .filter(([k]) => !['min', 'max', 'page'].includes(k))
            .map(([k, v]) => <input key={k} type="hidden" name={k} value={one(v) ?? ''} />)}
          <input name="min" inputMode="numeric" placeholder="₹ Min" defaultValue={input.min} aria-label="Minimum price" className="h-8 w-20 rounded border border-gray-300 px-2" />
          <input name="max" inputMode="numeric" placeholder="₹ Max" defaultValue={input.max} aria-label="Maximum price" className="h-8 w-20 rounded border border-gray-300 px-2" />
          <button className="h-8 rounded-full border border-gray-300 bg-white px-3 shadow-sm hover:bg-gray-50">Go</button>
        </form>
      </div>

      <div>
        <h3 className="mb-2 font-bold text-ink">Discount</h3>
        <ul className="space-y-1.5">
          {[10, 25, 40].map((d) => (
            <li key={d}>
              <Link href={href({ discount: input.discount === d ? undefined : String(d) })} className={`text-ink hover:text-buy-hover ${input.discount === d ? 'font-bold' : ''}`}>
                {d}% off or more
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-2 font-bold text-ink">Availability</h3>
        <Link href={href({ instock: input.inStock ? undefined : '1' })} className="flex items-center gap-2 text-ink hover:text-buy-hover">
          <span className={`flex h-4 w-4 items-center justify-center rounded-sm border ${input.inStock ? 'border-link bg-link' : 'border-gray-400 bg-white'}`}>
            {input.inStock && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
          </span>
          In stock only
        </Link>
      </div>

      {activeFilters && (
        <Link href={href({ brand: undefined, min: undefined, max: undefined, rating: undefined, discount: undefined, instock: undefined })} className="inline-block text-link hover:underline">
          Clear all filters
        </Link>
      )}
    </div>
  );

  return (
    <main className="store flex-1">
      <div className="border-b border-line bg-white shadow-sm">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <p className="text-sm text-ink" aria-live="polite">
            {result.total ? `${from}-${to} of ${result.total.toLocaleString('en-IN')} results` : 'No results'}
            {' for '}
            <span className="font-bold text-[#c45500]">{title}</span>
          </p>
          <Suspense>
            <SortSelect basePath={basePath} />
          </Suspense>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1500px] gap-6 px-3 py-5 sm:px-4">
        <aside className="hidden w-60 shrink-0 lg:block">{filters}</aside>

        <div className="min-w-0 flex-1">
          <details className="mb-4 rounded-lg bg-white p-3 lg:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold text-ink">
              <SlidersHorizontal className="h-4 w-4" /> Filters{activeFilters ? ' (active)' : ''}
            </summary>
            <div className="mt-4">{filters}</div>
          </details>

          {result.total === 0 ? (
            <div className="rounded-lg bg-white px-6 py-16 text-center">
              <SearchX className="mx-auto h-12 w-12 text-gray-300" />
              <h1 className="mt-4 text-xl font-bold text-ink">No results for {title}</h1>
              <p className="mt-1 text-sm text-muted">Try checking your spelling, removing filters or searching for something more general.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {['phone', 'shoes', 'watch', 'laptop', 'saree', 'headphones'].map((s) => (
                  <Link key={s} href={`${basePath}?q=${s}`} className="rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm text-ink hover:bg-gray-50">{s}</Link>
                ))}
              </div>
            </div>
          ) : (
            <>
              <h1 className="mb-3 text-xl font-bold text-ink">Results</h1>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {result.items.map((p, i) => (
                  <ProductCard key={p.id} p={toCard(p)} priority={i < 4} />
                ))}
              </div>

              {result.pages > 1 && (
                <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-1 text-sm">
                  {result.page > 1 ? (
                    <Link href={href({ page: String(result.page - 1) })} className="flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 hover:bg-gray-50">
                      <ChevronLeft className="h-4 w-4" /> Previous
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1 rounded-md border border-gray-200 px-3 py-2 text-gray-400"><ChevronLeft className="h-4 w-4" /> Previous</span>
                  )}
                  {pageWindow(result.page, result.pages).map((n, i) =>
                    n === 0 ? (
                      <span key={`gap${i}`} className="px-2 text-muted">…</span>
                    ) : n === result.page ? (
                      <span key={n} aria-current="page" className="rounded-md border border-ink bg-white px-3.5 py-2 font-bold">{n}</span>
                    ) : (
                      <Link key={n} href={href({ page: String(n) })} className="rounded-md px-3.5 py-2 hover:bg-white">{n}</Link>
                    ),
                  )}
                  {result.page < result.pages ? (
                    <Link href={href({ page: String(result.page + 1) })} className="flex items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-2 hover:bg-gray-50">
                      Next <ChevronRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1 rounded-md border border-gray-200 px-3 py-2 text-gray-400">Next <ChevronRight className="h-4 w-4" /></span>
                  )}
                </nav>
              )}
              <p className="mt-4 text-center text-xs text-muted">
                Prices from {inr(Math.min(...result.items.map((p) => p.price)))} on this page · Free delivery on all orders
              </p>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

/** Page numbers to show: first, last and two around the current page; 0 marks a gap. */
function pageWindow(page: number, pages: number) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pages));
  const sorted = [...set].sort((a, b) => a - b);
  const out: number[] = [];
  for (const n of sorted) {
    if (out.length && n - out[out.length - 1] > 1) out.push(0);
    out.push(n);
  }
  return out;
}
