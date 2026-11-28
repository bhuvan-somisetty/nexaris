'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, Tag } from 'lucide-react';
import { DEPARTMENTS } from '@/lib/departments';

interface Suggestion {
  label: string;
  href: string;
  kind: 'category' | 'product';
}

/** Header search: department scope + instant suggestions from /api/suggest. */
export const SearchBar: React.FC<{ className?: string }> = ({ className = '' }) => {
  const router = useRouter();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [scope, setScope] = useState(params.get('category') ?? '');
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLFormElement>(null);
  const listId = useId();

  useEffect(() => {
    setQuery(params.get('q') ?? '');
  }, [params]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggest?q=${encodeURIComponent(q)}`, { signal: ctrl.signal });
        if (res.ok) setItems((await res.json()).suggestions);
      } catch {
        /* typing again aborts the previous request */
      }
    }, 120);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    setActive(-1);
    router.push(href);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (active >= 0 && items[active]) return go(items[active].href);
    const sp = new URLSearchParams();
    if (query.trim()) sp.set('q', query.trim());
    if (scope) sp.set('category', scope);
    go(`/products${sp.size ? `?${sp}` : ''}`);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open || !items.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (a + 1) % items.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (a <= 0 ? items.length - 1 : a - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <form ref={boxRef} onSubmit={submit} role="search" className={`relative flex h-10 w-full rounded-md bg-white focus-within:ring-2 focus-within:ring-buy ${className}`}>
      <label className="sr-only" htmlFor={`${listId}-scope`}>Search in</label>
      <select
        id={`${listId}-scope`}
        value={scope}
        onChange={(e) => setScope(e.target.value)}
        className="hidden max-w-[8.5rem] cursor-pointer rounded-l-md border-r border-gray-300 bg-gray-100 px-2 text-xs text-gray-700 hover:bg-gray-200 focus:outline-none sm:block"
      >
        <option value="">All</option>
        {DEPARTMENTS.map((d) => (
          <option key={d.slug} value={d.slug}>{d.label}</option>
        ))}
      </select>
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder="Search Nexaris"
        aria-label="Search products"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        className="min-w-0 flex-1 rounded-l-md bg-transparent px-3 text-[15px] text-ink placeholder:text-gray-500 focus:outline-none sm:rounded-none"
      />
      <button type="submit" aria-label="Search" className="flex w-12 items-center justify-center rounded-r-md bg-buy text-ink hover:bg-buy-hover">
        <Search className="h-5 w-5" />
      </button>

      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
          {items.map((s, i) => (
            <li key={s.href} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(s.href)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${i === active ? 'bg-gray-100' : ''}`}
              >
                {s.kind === 'category' ? <Tag className="h-4 w-4 shrink-0 text-gray-400" /> : <Search className="h-4 w-4 shrink-0 text-gray-400" />}
                <span className="truncate text-ink">{s.label}</span>
                {s.kind === 'category' && <span className="ml-auto shrink-0 text-xs text-muted">Category</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
};
