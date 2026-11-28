import Link from 'next/link';
import type { ProductCardData } from '@/lib/catalog';
import { inr, discountPct, deliveryDate, deliveryDays } from '@/lib/format';
import { RatingPill } from './Rating';
import { AddToCartButton } from './AddToCartButton';

export function ProductCard({
  p,
  compact = false,
  priority = false,
}: {
  p: ProductCardData;
  compact?: boolean;
  priority?: boolean;
}) {
  const off = discountPct(p.price, p.mrp);
  return (
    <div className="group relative flex h-full flex-col rounded-lg bg-white p-3 transition-shadow hover:shadow-[0_2px_16px_rgba(15,17,17,0.12)]">
      <Link href={`/products/${p.slug}`} className="flex flex-1 flex-col" prefetch={false}>
        <div className="relative mb-3 aspect-square overflow-hidden rounded-md bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.image}
            alt={p.name}
            width={320}
            height={320}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {off >= 5 && (
            <span className="absolute left-0 top-2 rounded-r bg-deal px-2 py-0.5 text-[11px] font-bold text-white">
              {off}% off
            </span>
          )}
        </div>
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted">{p.brand}</p>
        <h3 className={`mt-0.5 text-sm leading-snug text-ink group-hover:text-link ${compact ? 'line-clamp-2' : 'line-clamp-2 min-h-[2.5rem]'}`}>
          {p.name}
        </h3>
        <div className="mt-1.5">
          <RatingPill rating={p.rating} reviews={p.reviews} />
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-lg font-semibold text-ink">{inr(p.price)}</span>
          {off > 0 && <span className="text-xs text-muted line-through">M.R.P. {inr(p.mrp!)}</span>}
        </div>
        {!compact && (
          <p className="mt-1 text-xs text-muted">
            {p.stock > 0 ? (
              <>
                FREE delivery <span className="font-semibold text-ink">{deliveryDate(deliveryDays(p.slug))}</span>
              </>
            ) : (
              <span className="font-medium text-deal">Currently unavailable</span>
            )}
          </p>
        )}
      </Link>
      {!compact && p.stock > 0 && (
        <div className="mt-3">
          <AddToCartButton productId={p.id} name={p.name} slug={p.slug} price={p.price} image={p.image} size="sm" />
        </div>
      )}
    </div>
  );
}
