import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, Store } from 'lucide-react';
import { Header } from '@/components/Header';
import { RatingPill } from '@/components/store/Rating';
import { sellers, toCard } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Our sellers' };
export const revalidate = 3600;

export default function SellersPage() {
  const list = sellers();
  return (
    <>
      <Header />
      <main className="store flex-1">
        <div className="mx-auto max-w-[1500px] px-3 py-6 sm:px-4">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-card p-6">
            <div>
              <h1 className="font-display text-3xl font-semibold text-ink">Our sellers</h1>
              <p className="mt-1 text-sm text-muted">
                {list.length} verified stores sell on Nexaris. Every order is covered by Nexaris Buyer Protection.
              </p>
            </div>
            <Link href="/register" className="inline-flex h-10 items-center rounded-full bg-cta px-6 text-sm font-medium text-porcelain hover:bg-cta-hover">
              Start selling on Nexaris
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((s) => (
              <Link key={s.id} href={`/products?seller=${s.id}`} className="group flex flex-col rounded-2xl bg-card p-5 transition-shadow hover:shadow-[0_2px_16px_rgba(15,17,17,0.12)]">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-nav text-buy">
                    <Store className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="flex items-center gap-1.5 font-display text-xl font-semibold text-ink group-hover:text-link">
                      {s.name} <BadgeCheck className="h-4 w-4 text-link" aria-label="Verified seller" />
                    </h2>
                    <p className="text-xs text-muted">{s.count.toLocaleString('en-IN')} products · {s.categories.join(', ')}</p>
                    <div className="mt-1"><RatingPill rating={Math.round(s.rating * 10) / 10} reviews={s.reviews} /></div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {s.showcase.map((p) => {
                    const c = toCard(p);
                    return (
                      <div key={p.id} className="plate aspect-square overflow-hidden rounded">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.image} alt={c.name} width={96} height={96} loading="lazy" className="h-full w-full object-contain" />
                      </div>
                    );
                  })}
                </div>
                <span className="mt-4 text-sm text-link group-hover:underline">Visit the store</span>
              </Link>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
