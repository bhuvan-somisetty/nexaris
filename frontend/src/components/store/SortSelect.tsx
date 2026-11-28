'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export const SORTS = [
  { value: 'relevance', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Avg. Customer Review' },
  { value: 'discount', label: 'Biggest discount' },
  { value: 'newest', label: 'Newest Arrivals' },
];

export function SortSelect({ basePath = '/products' }: { basePath?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <label className="flex items-center gap-2 text-sm text-ink">
      <span className="text-muted">Sort by</span>
      <select
        value={params.get('sort') ?? 'relevance'}
        onChange={(e) => {
          const sp = new URLSearchParams(params);
          if (e.target.value === 'relevance') sp.delete('sort');
          else sp.set('sort', e.target.value);
          sp.delete('page');
          router.push(`${basePath}${sp.size ? `?${sp}` : ''}`);
        }}
        className="h-8 rounded-md border border-gray-300 bg-gray-50 px-2 text-sm shadow-sm hover:bg-gray-100 focus:border-link focus:outline-none"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>{s.label}</option>
        ))}
      </select>
    </label>
  );
}
