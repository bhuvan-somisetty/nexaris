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
    <form ref={boxRef} onSubmit={submit} role="search" className={`relative flex h-11 w-full items-center rounded-full bg-card p-1 shadow-[inset_0_0_0_1px_rgba(255,240,213,0.15)] focus-within:ring-2 focus-within:ring-buy/70 ${className}`}>
      <label className="sr-only" htmlFor={`${listId}-scope`}>Search in</label>
      <select
        id={`${listId}-scope`}
        value={scope}
        onChange={(e) => setScope(e.target.value)}
        className="hidden h-full max-w-[9rem] cursor-pointer rounded-full bg-plate px-3 text-xs font-medium text-ink focus:outline-none sm:block"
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
        placeholder="Search products, brands and more"
        aria-label="Search products"
        role="combobox"
        aria-expanded={open && items.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        className="min-w-0 flex-1 bg-transparent px-3 text-[15px] text-ink placeholder:text-muted focus:outline-none"
      />
      <button type="submit" aria-label="Search" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-buy text-white transition-colors hover:bg-buy-hover">
        <Search className="h-4 w-4" />
      </button>

      {open && items.length > 0 && (
        <ul id={listId} role="listbox" className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-line bg-card py-1 shadow-2xl">
          {items.map((s, i) => (
            <li key={s.href} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => go(s.href)}
                onMouseEnter={() => setActive(i)}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm ${i === active ? 'bg-plate' : ''}`}
              >
                {s.kind === 'category' ? <Tag className="h-4 w-4 shrink-0 text-muted" /> : <Search className="h-4 w-4 shrink-0 text-muted" />}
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
