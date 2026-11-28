'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { inr } from '@/lib/format';

export interface ViewedItem {
  slug: string;
  name: string;
  price: number;
  image: string;
}

const KEY = 'nexaris.recentlyViewed';

export function rememberViewed(item: ViewedItem) {
  try {
    const list = (JSON.parse(localStorage.getItem(KEY) ?? '[]') as ViewedItem[]).filter((i) => i.slug !== item.slug);
    localStorage.setItem(KEY, JSON.stringify([item, ...list].slice(0, 16)));
  } catch {
    /* history is a convenience; ignore storage errors */
  }
}

/** "Your browsing history" row, read from this browser only. */
export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const [items, setItems] = useState<ViewedItem[]>([]);
  useEffect(() => {
    try {
      setItems((JSON.parse(localStorage.getItem(KEY) ?? '[]') as ViewedItem[]).filter((i) => i.slug !== exclude));
    } catch {
      setItems([]);
    }
  }, [exclude]);

  if (!items.length) return null;
  return (
    <section className="rounded-2xl bg-card p-4 sm:p-5">
      <h2 className="mb-3 font-display text-2xl font-semibold text-ink">Your browsing history</h2>
      <div className="no-scrollbar flex gap-3 overflow-x-auto">
        {items.map((i) => (
          <Link key={i.slug} href={`/products/${i.slug}`} className="group w-36 shrink-0">
            <div className="plate aspect-square overflow-hidden rounded-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={i.image} alt={i.name} width={144} height={144} loading="lazy" className="h-full w-full object-contain" />
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs text-ink group-hover:text-link">{i.name}</p>
            <p className="text-sm font-semibold text-ink">{inr(i.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Records a product view; renders nothing. */
export function TrackView({ slug, name, price, image }: ViewedItem) {
  useEffect(() => {
    rememberViewed({ slug, name, price, image });
  }, [slug, name, price, image]);
  return null;
}
