import { Star } from 'lucide-react';

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i + 1));
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star className="absolute inset-0 text-[#d9cbb8]" style={{ width: size, height: size }} strokeWidth={1.5} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="fill-star text-star" style={{ width: size, height: size }} strokeWidth={1.5} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Compact green rating pill with review count. */
export function RatingPill({ rating, reviews }: { rating: number; reviews: number }) {
  if (!reviews) return <span className="text-xs text-muted">No reviews yet</span>;
  const tone = rating >= 4 ? 'bg-ok' : rating >= 3 ? 'bg-[#e59700]' : 'bg-deal';
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      <span className={`inline-flex items-center gap-0.5 rounded px-1.5 py-px font-semibold text-white ${tone}`}>
        {rating.toFixed(1)}
        <Star className="h-2.5 w-2.5 fill-white" strokeWidth={0} />
      </span>
      <span className="text-muted">({reviews.toLocaleString('en-IN')})</span>
      <span className="sr-only">Rated {rating.toFixed(1)} out of 5 from {reviews} reviews</span>
    </span>
  );
}
