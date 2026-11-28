export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export const discountPct = (price: number, mrp: number | null | undefined) =>
  mrp && mrp > price ? Math.round((1 - price / mrp) * 100) : 0;

/** Delivery date `days` from today in India time, e.g. "Tue, 3 Dec". */
export function deliveryDate(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });
}

/** Stable 2–4 day estimate per product so server and client renders agree. */
export const deliveryDays = (key: string) => 2 + (key.charCodeAt(key.length - 1) % 3);
