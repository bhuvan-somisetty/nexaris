import type { Metadata } from 'next';
import { Header } from '@/components/Header';
import credits from '@/data/image-credits.json';

export const metadata: Metadata = { title: 'Image credits' };

type Credit = { image: string; source: string; title: string; creator?: string; license: string; url: string };

export default function CreditsPage() {
  const list = credits as Credit[];
  const sources = [...new Set(list.map((c) => c.source))];
  return (
    <>
      <Header />
      <main className="store flex-1">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <div className="rounded-2xl bg-card p-6">
            <h1 className="font-display text-3xl font-semibold text-ink">Image credits</h1>
            <p className="mt-2 text-sm text-muted">
              Product photos on Nexaris are demo images from {sources.join(', ')}, used under their licenses (mostly CC0
              public domain; CC BY images are credited below). They illustrate each product type and are not photos of
              the exact listed item.
            </p>
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {list.map((c) => (
                <li key={c.image} className="flex gap-3 rounded-md border border-line p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.image} alt="" width={56} height={56} loading="lazy" className="h-14 w-14 shrink-0 rounded bg-plate object-contain mix-blend-multiply" />
                  <div className="min-w-0 text-xs">
                    <a href={c.url} target="_blank" rel="noopener noreferrer" className="line-clamp-1 font-medium text-link hover:underline">
                      {c.title}
                    </a>
                    <p className="text-muted">
                      {c.creator ? `${c.creator} · ` : ''}
                      {c.source} · {c.license}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </>
  );
}
