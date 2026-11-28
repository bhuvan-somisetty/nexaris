'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, Loader2, Lock, MapPin, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { useWishlist } from '@/context/WishlistContext';
import { inr, deliveryDate, deliveryDays } from '@/lib/format';
import { AddToCartButton } from './AddToCartButton';

interface Props {
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  seller: string;
  stock: number;
}

export function BuyBox({ productId, slug, name, price, image, seller, stock: initialStock }: Props) {
  const router = useRouter();
  const { user } = useAuth();
  const { wishlist, addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [stock, setStock] = useState(initialStock);
  const [qty, setQty] = useState(1);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');
  // Dates depend on the visitor's clock, so render them only after hydration.
  const [dates, setDates] = useState<{ standard: string; fastest: string } | null>(null);

  // The page is served from the catalog snapshot; refresh stock from the live API quietly.
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/products/${slug}`, { timeout: 15000 })
      .then((res) => {
        const inv = res.data?.inventory;
        if (!cancelled && inv) setStock(Math.max(0, inv.quantity - (inv.reserved ?? 0)));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const saved = isInWishlist(productId, null);
  const toggleWishlist = async () => {
    if (!user) {
      router.push(`/login?next=/products/${slug}`);
      return;
    }
    setSaving(true);
    const item = wishlist?.items.find((i) => i.productId === productId && !i.variantId);
    if (item) {
      await removeFromWishlist(item.id);
      setNote('Removed from your wishlist');
    } else {
      const res = await addToWishlist(productId, null);
      setNote(res.success ? 'Saved to your wishlist' : res.message ?? 'Could not save');
    }
    setSaving(false);
    setTimeout(() => setNote(''), 3000);
  };

  const inStock = stock > 0;
  useEffect(() => {
    const days = deliveryDays(slug);
    setDates({ standard: deliveryDate(days), fastest: deliveryDate(Math.max(1, days - 1)) });
  }, [slug]);

  return (
    <div className="rounded-lg border border-line bg-white p-4 text-sm">
      <p className="text-2xl font-semibold text-ink">{inr(price)}</p>
      <p className="mt-2 flex items-start gap-1.5 text-ink">
        <Truck className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
        <span>
          <span className="text-link">FREE delivery</span> <span className="font-bold">{dates?.standard ?? 'in 2–4 days'}</span>
          <span className="block text-xs text-muted">Or fastest delivery <span className="font-semibold text-ink">{dates?.fastest ?? 'tomorrow'}</span>.</span>
        </span>
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-xs text-link">
        <MapPin className="h-3.5 w-3.5" /> Delivering to India
      </p>

      <p className={`mt-3 text-lg font-medium ${inStock ? 'text-ok' : 'text-deal'}`} aria-live="polite">
        {inStock ? (stock <= 5 ? `Only ${stock} left in stock.` : 'In stock') : 'Currently unavailable'}
      </p>

      {inStock && (
        <>
          <label className="mt-3 flex items-center gap-2">
            <span className="text-ink">Quantity:</span>
            <select
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="h-8 rounded-lg border border-gray-300 bg-gray-50 px-2 shadow-sm focus:border-link focus:outline-none"
            >
              {Array.from({ length: Math.min(10, stock) }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="mt-4 space-y-2.5">
            <AddToCartButton productId={productId} name={name} slug={slug} price={price} image={image} quantity={qty} />
            <AddToCartButton productId={productId} name={name} slug={slug} price={price} image={image} quantity={qty} buyNow />
          </div>
        </>
      )}

      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
        <dt className="text-muted">Ships from</dt>
        <dd className="text-ink">Nexaris</dd>
        <dt className="text-muted">Sold by</dt>
        <dd className="text-link">{seller}</dd>
        <dt className="text-muted">Returns</dt>
        <dd className="text-ink">7-day replacement</dd>
        <dt className="text-muted">Payment</dt>
        <dd className="flex items-center gap-1 text-ink"><Lock className="h-3 w-3" /> Secure transaction</dd>
      </dl>

      <hr className="my-4 border-line" />
      <button
        type="button"
        onClick={toggleWishlist}
        disabled={saving}
        className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white text-ink shadow-sm hover:bg-gray-50 disabled:opacity-60"
      >
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Heart className={`h-4 w-4 ${saved ? 'fill-deal text-deal' : ''}`} />}
        {saved ? 'Saved to wishlist' : 'Add to wishlist'}
      </button>
      <p aria-live="polite" className="mt-1 text-center text-xs text-muted">{note}</p>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] text-link">
        <span className="flex flex-col items-center gap-1"><RotateCcw className="h-5 w-5 text-muted" />7 days replacement</span>
        <span className="flex flex-col items-center gap-1"><Truck className="h-5 w-5 text-muted" />Free delivery</span>
        <span className="flex flex-col items-center gap-1"><ShieldCheck className="h-5 w-5 text-muted" />Buyer protection</span>
      </div>
    </div>
  );
}
