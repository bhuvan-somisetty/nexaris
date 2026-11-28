'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Loader2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';

interface Props {
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  quantity?: number;
  size?: 'sm' | 'lg';
  /** Go straight to checkout after adding ("Buy Now"). */
  buyNow?: boolean;
}

export function AddToCartButton({ productId, name, slug, price, image, quantity = 1, size = 'lg', buyNow = false }: Props) {
  const { addToCart, isGuest } = useCart();
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const onClick = async () => {
    setState('busy');
    const res = await addToCart(productId, null, quantity, { name, slug, price, image });
    if (!res.success) {
      setState('error');
      setMessage(res.message ?? 'Could not add to cart');
      setTimeout(() => setState('idle'), 3500);
      return;
    }
    if (buyNow) {
      router.push(isGuest ? '/login?next=/checkout' : '/checkout');
      return;
    }
    setState('done');
    setTimeout(() => setState('idle'), 2000);
  };

  const base =
    size === 'sm'
      ? 'h-8 w-full rounded-full text-xs font-medium'
      : 'h-11 w-full rounded-full text-sm font-medium';
  const tone = buyNow ? 'bg-buy text-white hover:bg-buy-hover' : 'bg-cta text-porcelain hover:bg-cta-hover';

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={state === 'busy'}
        className={`${base} ${tone} inline-flex items-center justify-center gap-1.5 shadow-[0_1px_2px_rgba(15,17,17,0.15)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link disabled:opacity-70`}
      >
        {state === 'busy' && <Loader2 className="h-4 w-4 animate-spin" />}
        {state === 'done' && <Check className="h-4 w-4" />}
        {state === 'done' ? 'Added' : buyNow ? 'Buy Now' : 'Add to cart'}
      </button>
      <p aria-live="polite" className="mt-1 min-h-0 text-xs text-deal">
        {state === 'error' ? message : ''}
      </p>
    </div>
  );
}
