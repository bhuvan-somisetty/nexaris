'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/** Horizontally scrolling row with arrow buttons (desktop) and swipe (touch). */
export function Shelf({
  title,
  href,
  aside,
  children,
}: {
  title: string;
  href?: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.85, behavior: 'smooth' });

  return (
    <section className="rounded-2xl bg-card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
        {aside}
        {href && (
          <Link href={href} className="text-sm text-link hover:text-deal hover:underline">
            See all
          </Link>
        )}
      </div>
      <div className="group/shelf relative">
        <div ref={row} className="no-scrollbar -mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
          {children}
        </div>
        <button
          type="button"
          aria-label="Scroll left"
          onClick={() => scroll(-1)}
          className="absolute -left-2 top-1/3 hidden h-20 w-10 items-center justify-center rounded-md border border-line bg-card/95 shadow-md hover:bg-card sm:flex sm:opacity-0 sm:group-hover/shelf:opacity-100 focus-visible:opacity-100"
        >
          <ChevronLeft className="h-6 w-6 text-ink" />
        </button>
        <button
          type="button"
          aria-label="Scroll right"
          onClick={() => scroll(1)}
          className="absolute -right-2 top-1/3 hidden h-20 w-10 items-center justify-center rounded-md border border-line bg-card/95 shadow-md hover:bg-card sm:flex sm:opacity-0 sm:group-hover/shelf:opacity-100 focus-visible:opacity-100"
        >
          <ChevronRight className="h-6 w-6 text-ink" />
        </button>
      </div>
    </section>
  );
}

export function ShelfItem({ children }: { children: React.ReactNode }) {
  return <div className="w-[46%] shrink-0 snap-start sm:w-52 lg:w-56">{children}</div>;
}
