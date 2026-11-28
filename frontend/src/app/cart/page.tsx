'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Header } from '@/components/Header';
import { RecentlyViewed } from '@/components/store/RecentlyViewed';
import { imageFor } from '@/lib/product-image';
import { inr } from '@/lib/format';

export default function CartPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { cart, loading: cartLoading, isGuest, updateQuantity, removeItem, clearCart } = useCart();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  const items = cart?.items ?? [];
  const count = items.reduce((n, i) => n + i.quantity, 0);
  const priceOf = (i: (typeof items)[number]) => (i.variant?.price ? parseFloat(i.variant.price) : parseFloat(i.product.price));
  const subtotal = items.reduce((s, i) => s + priceOf(i) * i.quantity, 0);
  const wrongRole = !!user && user.role !== 'CUSTOMER';

  const flash = (tone: 'ok' | 'error', text: string) => {
    setMessage({ tone, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const setQty = async (id: string, qty: number) => {
    setBusyId(id);
    if (qty <= 0) await removeItem(id);
    else {
      const res = await updateQuantity(id, qty);
      if (!res.success) flash('error', res.message ?? 'Could not update quantity');
    }
    setBusyId(null);
  };

  const remove = async (id: string, name: string) => {
    setBusyId(id);
    await removeItem(id);
    setBusyId(null);
    flash('ok', `${name} was removed from your cart.`);
  };

  const checkout = () => router.push(isGuest ? '/login?next=/checkout' : '/checkout');

  return (
    <>
      <Header />
      <main className="store flex-1">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 items-start gap-5 px-3 py-5 sm:px-4 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="rounded-2xl bg-card p-5">
            <div className="flex items-end justify-between border-b border-line pb-3">
              <div>
                <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">Shopping Cart</h1>
                {items.length > 0 && (
                  <button type="button" onClick={clearCart} className="mt-1 text-sm text-link hover:text-deal hover:underline">
                    Remove all items
                  </button>
                )}
              </div>
              {items.length > 0 && <span className="hidden text-sm text-muted sm:block">Price</span>}
            </div>

            <p aria-live="polite" className={`text-sm ${message?.tone === 'error' ? 'text-deal' : 'text-ok'}`}>
              {message && <span className="mt-3 block">{message.text}</span>}
            </p>

            {wrongRole ? (
              <p className="py-10 text-center text-sm text-muted">Seller and admin accounts can’t place orders. Sign in with a customer account to shop.</p>
            ) : (authLoading || cartLoading) && items.length === 0 ? (
              <div className="flex justify-center py-16"><Loader2 className="h-7 w-7 animate-spin text-muted" /></div>
            ) : items.length === 0 ? (
              <div className="py-10">
                <h2 className="text-xl font-bold text-ink">Your Nexaris Cart is empty</h2>
                <p className="mt-1 text-sm text-muted">Check today’s deals or keep shopping. Items you add will show up here.</p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href="/deals" className="inline-flex h-9 items-center rounded-full bg-cta px-5 text-sm text-porcelain hover:bg-cta-hover">Shop today’s deals</Link>
                  {isGuest && (
                    <Link href="/login?next=/cart" className="inline-flex h-9 items-center rounded-full border border-line bg-card px-5 text-sm text-ink hover:bg-plate">
                      Sign in to your account
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {items.map((item) => {
                  const busy = busyId === item.id;
                  return (
                    <li key={item.id} className={`flex gap-4 py-4 ${busy ? 'opacity-60' : ''}`}>
                      <Link href={`/products/${item.product.slug}`} className="plate h-28 w-28 shrink-0 overflow-hidden rounded-md sm:h-40 sm:w-40">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imageFor(item.product)} alt={item.product.name} width={160} height={160} className="h-full w-full object-contain" />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-3">
                          <Link href={`/products/${item.product.slug}`} className="line-clamp-2 text-base text-ink hover:text-link sm:text-lg">
                            {item.product.name}
                          </Link>
                          <span className="shrink-0 text-lg font-bold text-ink">{inr(priceOf(item))}</span>
                        </div>
                        {item.variant && <p className="text-xs text-muted">{item.variant.name}</p>}
                        <p className="mt-1 text-xs text-ok">In stock</p>
                        <p className="text-xs text-muted">Eligible for FREE delivery</p>
                        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                          <label className="flex items-center gap-1.5">
                            <span className="sr-only">Quantity</span>
                            <select
                              value={item.quantity}
                              disabled={busy}
                              onChange={(e) => setQty(item.id, Number(e.target.value))}
                              className="h-8 rounded-lg border border-line bg-plate px-2 shadow-sm focus:border-link focus:outline-none"
                            >
                              <option value={0}>0 (Delete)</option>
                              {Array.from({ length: Math.max(10, item.quantity) }, (_, i) => i + 1).map((n) => (
                                <option key={n} value={n}>Qty: {n}</option>
                              ))}
                            </select>
                          </label>
                          <span className="h-4 w-px bg-line" />
                          <button type="button" disabled={busy} onClick={() => remove(item.id, item.product.name)} className="text-link hover:underline">
                            Delete
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {items.length > 0 && (
              <p className="border-t border-line pt-3 text-right text-lg text-ink">
                Subtotal ({count} item{count === 1 ? '' : 's'}): <span className="font-bold">{inr(subtotal)}</span>
              </p>
            )}
          </section>

          {items.length > 0 && !wrongRole && (
            <aside className="rounded-2xl bg-card p-5 lg:sticky lg:top-28">
              <p className="flex items-start gap-1.5 text-sm text-ok">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                Your order is eligible for FREE delivery.
              </p>
              <p className="mt-3 text-lg text-ink">
                Subtotal ({count} item{count === 1 ? '' : 's'}): <span className="font-bold">{inr(subtotal)}</span>
              </p>
              <button type="button" onClick={checkout} className="mt-4 h-10 w-full rounded-full bg-cta text-sm text-porcelain shadow-sm hover:bg-cta-hover">
                Proceed to Buy
              </button>
              {isGuest && <p className="mt-2 text-center text-xs text-muted">You’ll sign in or create an account at checkout.</p>}
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
                <ShieldCheck className="h-4 w-4" /> Safe and secure payments. 7-day easy returns.
              </p>
            </aside>
          )}
        </div>
        <div className="mx-auto max-w-[1500px] px-3 pb-10 sm:px-4">
          <RecentlyViewed />
        </div>
      </main>
    </>
  );
}
