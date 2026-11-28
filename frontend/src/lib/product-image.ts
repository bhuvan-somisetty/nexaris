// Resolves a product to a photo that actually matches what it is.
//
// Product names follow "<Brand> <Type> – <Color> (<Model>)". The type maps to a
// visual group, and each group has a few self-hosted photo sets in
// public/img/p (see src/data/image-pools.json and /credits for sources).
import pools from '@/data/image-pools.json';
import uniqueIds from '@/data/unique-images.json';

const POOLS = pools.groups as Record<string, string[][]>;
// Catalog products each have their own generated photo (scripts/build-product-images.mjs).
const UNIQUE = new Set(uniqueIds as string[]);
const TYPES = Object.entries(pools.types as Record<string, string>).sort((a, b) => b[0].length - a[0].length);

// Fallbacks for products whose names don't carry a known type.
const KEYWORDS: [RegExp, string][] = [
  [/iphone|galaxy|pixel|phone/i, 'phone'],
  [/macbook|laptop|notebook/i, 'laptop'],
  [/ipad|tablet/i, 'tablet'],
  [/jacket|hoodie/i, 'jacket'],
  [/shirt/i, 'shirt'],
  [/tee|t-shirt/i, 'tshirt'],
  [/jeans/i, 'jeans'],
  [/shoe|sneaker/i, 'sneakers'],
  [/watch/i, 'watch'],
  [/headphone|headset/i, 'headphones'],
  [/earbud|airpod/i, 'earbuds'],
  [/book|novel|guide/i, 'books'],
  [/dress/i, 'dress'],
  [/bag/i, 'handbag'],
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function imageGroup(name: string): string | null {
  for (const [type, group] of TYPES) if (name.includes(type)) return group;
  for (const [re, group] of KEYWORDS) if (re.test(name)) return group;
  return null;
}

/** All photos for a product (main first). */
export function productImages(name: string, key: string = name): string[] {
  const id = hash(name).toString(16).padStart(8, '0');
  if (UNIQUE.has(id)) return [`/img/u/${id}.webp`];
  const group = imageGroup(name);
  const sets = group ? POOLS[group] : undefined;
  if (!sets?.length) return [pools.fallback];
  return sets[hash(key) % sets.length];
}

export function productImage(name: string, key: string = name): string {
  return productImages(name, key)[0];
}

/** Placeholder URLs from the seed data that don't show the actual product. */
export const isPlaceholder = (url: string | null | undefined) => !url || /picsum.photos/.test(url);

/**
 * For API objects coming from the backend (cart, orders, wishlist): keeps a real
 * uploaded photo, otherwise resolves a matching one from the product name.
 */
export function imageFor(
  p: { name?: string | null; slug?: string | null; images?: { url: string }[] | null } | null | undefined,
  storedUrl?: string | null,
): string {
  const stored = storedUrl ?? p?.images?.[0]?.url;
  if (!isPlaceholder(stored)) return stored!;
  if (!p?.name) return pools.fallback;
  return productImage(p.name, p.slug ?? p.name);
}

export function groupCover(group: string): string {
  return POOLS[group]?.[0]?.[0] ?? pools.fallback;
}
