import Link from 'next/link';
import { Header } from '@/components/Header';
import { HeroCarousel, type HeroSlide } from '@/components/store/HeroCarousel';
import { ProductCard } from '@/components/store/ProductCard';
import { Shelf, ShelfItem } from '@/components/store/Shelf';
import { Countdown } from '@/components/store/Countdown';
import { RecentlyViewed } from '@/components/store/RecentlyViewed';
import { bestSellers, deals, newArrivals, toCard, topRated } from '@/lib/catalog';
import { groupCover } from '@/lib/product-image';
import { DEPARTMENTS } from '@/lib/departments';
import pools from '@/data/image-pools.json';

export const revalidate = 3600;

const cover = (group: string, n = 0) => (pools.groups as Record<string, string[][]>)[group]?.[n]?.[0] ?? groupCover(group);

const SLIDES: HeroSlide[] = [
  {
    eyebrow: 'Electronics sale',
    title: 'Up to 40% off phones, laptops & audio',
    subtitle: 'Top brands, no-cost EMI and free next-day delivery on thousands of gadgets.',
    cta: 'Shop electronics',
    href: '/products?category=electronics&sort=discount',
    background: 'linear-gradient(115deg, #0d3b52 0%, #17627d 55%, #2a8aa5 100%)',
    images: [cover('phone'), cover('laptop', 1), cover('headphones')],
  },
  {
    eyebrow: 'The fashion edit',
    title: 'New-season styles from ₹199',
    subtitle: 'Dresses, kurtis, sneakers and bags picked for every occasion.',
    cta: 'Explore fashion',
    href: '/products?category=fashion',
    background: 'linear-gradient(115deg, #6b2333 0%, #a3434f 55%, #c9705f 100%)',
    images: [cover('dress', 2), cover('sneakers'), cover('handbag', 1)],
  },
  {
    eyebrow: 'Home & kitchen',
    title: 'Make every corner better',
    subtitle: 'Cookware, furniture, appliances and decor at everyday low prices.',
    cta: 'Shop home',
    href: '/products?category=home-kitchen',
    background: 'linear-gradient(115deg, #24402f 0%, #3f6b4d 55%, #6b9470 100%)',
    images: [cover('cookware'), cover('chair'), cover('lamp')],
  },
  {
    eyebrow: 'Sports & fitness',
    title: 'Gear up for game day',
    subtitle: 'Cricket bats, footballs, yoga mats and cycles from the brands players trust.',
    cta: 'Shop sports',
    href: '/products?category=sports-fitness',
    background: 'linear-gradient(115deg, #1b2f5e 0%, #2c5596 55%, #4a7fc0 100%)',
    images: [cover('cricket'), cover('football'), cover('gym', 2)],
  },
];

const QUADS = [
  {
    title: 'Up to 40% off | Electronics',
    href: '/products?category=electronics',
    tiles: [
      { label: 'Smartphones', group: 'phone', href: '/products?category=smartphones' },
      { label: 'Laptops', group: 'laptop', href: '/products?category=laptops' },
      { label: 'Headphones', group: 'headphones', href: '/products?category=headphones-cat' },
      { label: 'Smartwatches', group: 'smartwatch', href: '/products?category=smartwatches-cat' },
    ],
  },
  {
    title: 'Refresh your wardrobe',
    href: '/products?category=fashion',
    tiles: [
      { label: "Men's shirts", group: 'shirt', href: '/products?category=men-s-shirts-cat' },
      { label: 'Dresses', group: 'dress', href: '/products?category=dresses-cat' },
      { label: 'Footwear', group: 'sneakers', href: '/products?category=men-s-footwear-cat' },
      { label: 'Handbags', group: 'handbag', href: '/products?category=handbags-cat' },
    ],
  },
  {
    title: 'Home essentials under ₹999',
    href: '/products?category=home-kitchen&max=999',
    tiles: [
      { label: 'Kitchen', group: 'cookware', href: '/products?category=kitchen-cat' },
      { label: 'Furniture', group: 'chair', href: '/products?category=furniture-cat' },
      { label: 'Appliances', group: 'microwave', href: '/products?category=appliances-cat' },
      { label: 'Decor', group: 'decor', href: '/products?category=home-decor-cat' },
    ],
  },
  {
    title: 'Beauty & grooming',
    href: '/products?category=beauty',
    tiles: [
      { label: 'Lipsticks', group: 'lips', href: '/products?q=lipstick' },
      { label: 'Eye makeup', group: 'eyes', href: '/products?q=mascara' },
      { label: 'Skincare', group: 'skincare', href: '/products?category=skincare-cat' },
      { label: 'Watches', group: 'watch', href: '/products?category=watches-cat' },
    ],
  },
  {
    title: 'Play more, train harder',
    href: '/products?category=sports-fitness',
    tiles: [
      { label: 'Cricket', group: 'cricket', href: '/products?category=cricket-cat' },
      { label: 'Football', group: 'football', href: '/products?category=football-cat' },
      { label: 'Gym & fitness', group: 'gym', href: '/products?category=gym-fitness-cat' },
      { label: 'Cycling', group: 'bicycle', href: '/products?category=cycling-cat' },
    ],
  },
  {
    title: 'For kids & school',
    href: '/products?category=kids',
    tiles: [
      { label: 'Toys', group: 'toys', href: '/products?category=toys-cat' },
      { label: 'School essentials', group: 'school', href: '/products?category=school-essentials-cat' },
      { label: 'Girls clothing', group: 'kidsdress', href: '/products?category=girls-clothing-cat' },
      { label: 'Backpacks', group: 'backpack', href: '/products?q=backpack' },
    ],
  },
  {
    title: 'Bestselling books',
    href: '/products?category=books',
    tiles: [
      { label: 'Programming', group: 'books', href: '/products?category=programming-books-cat' },
      { label: 'Fiction', group: 'books', href: '/products?category=fiction-cat' },
      { label: 'Academic', group: 'books', href: '/products?category=academic-cat' },
      { label: 'Business', group: 'books', href: '/products?category=business-books-cat' },
    ],
  },
  {
    title: 'Ride ready | Automotive',
    href: '/products?category=automotive',
    tiles: [
      { label: 'Helmets', group: 'cyclehelmet', href: '/products?q=helmet' },
      { label: 'Bike accessories', group: 'bikegear', href: '/products?category=bike-accessories-cat' },
      { label: 'Car accessories', group: 'caracc', href: '/products?category=car-accessories-cat' },
      { label: 'Dash cams', group: 'actioncam', href: '/products?q=dash+cam' },
    ],
  },
];

function QuadCard({ quad, offset }: { quad: (typeof QUADS)[number]; offset: number }) {
  return (
    <div className="flex flex-col rounded-lg bg-white p-4">
      <h2 className="mb-3 text-lg leading-snug font-bold text-ink">{quad.title}</h2>
      <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2">
        {quad.tiles.map((t, i) => (
          <Link key={t.label} href={t.href} className="group">
            <div className="aspect-square overflow-hidden rounded bg-gray-50">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cover(t.group, (i + offset) % 3)}
                alt=""
                width={160}
                height={160}
                loading={offset === 0 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <p className="mt-1 text-xs text-ink group-hover:text-link">{t.label}</p>
          </Link>
        ))}
      </div>
      <Link href={quad.href} className="mt-3 text-sm text-link hover:text-buy-hover hover:underline">
        Shop now
      </Link>
    </div>
  );
}

export default function Home() {
  const dealItems = deals(18).map(toCard);
  const sections = [
    { title: 'Best sellers in Electronics', slug: 'electronics' },
    { title: 'Best sellers in Fashion', slug: 'fashion' },
    { title: 'Best sellers in Home & Kitchen', slug: 'home-kitchen' },
  ];

  return (
    <>
      <Header />
      <main className="store flex-1">
        <HeroCarousel slides={SLIDES} />

        <div className="relative z-10 mx-auto -mt-14 max-w-[1500px] space-y-5 px-3 pb-10 sm:-mt-32 sm:px-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUADS.slice(0, 4).map((q) => (
              <QuadCard key={q.title} quad={q} offset={0} />
            ))}
          </div>

          {/* Departments */}
          <section aria-label="Shop by department" className="rounded-lg bg-white px-4 py-5">
            <div className="no-scrollbar flex justify-between gap-4 overflow-x-auto">
              {DEPARTMENTS.map((d, i) => (
                <Link key={d.slug} href={`/products?category=${d.slug}`} className="group flex w-24 shrink-0 flex-col items-center text-center">
                  <span className="h-20 w-20 overflow-hidden rounded-full bg-gray-100 ring-1 ring-gray-200 transition-shadow group-hover:ring-2 group-hover:ring-buy">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cover(d.group, i % 2)} alt="" width={80} height={80} loading="lazy" className="h-full w-full object-cover" />
                  </span>
                  <span className="mt-2 text-xs font-medium text-ink group-hover:text-link">{d.label}</span>
                </Link>
              ))}
            </div>
          </section>

          <Shelf title="Today's Deals" href="/deals" aside={<Countdown />}>
            {dealItems.map((p) => (
              <ShelfItem key={p.id}>
                <ProductCard p={p} />
              </ShelfItem>
            ))}
          </Shelf>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUADS.slice(4).map((q) => (
              <QuadCard key={q.title} quad={q} offset={1} />
            ))}
          </div>

          {sections.map((s) => (
            <Shelf key={s.slug} title={s.title} href={`/products?category=${s.slug}&sort=rating`}>
              {bestSellers(14, s.slug).map((p) => (
                <ShelfItem key={p.id}>
                  <ProductCard p={toCard(p)} />
                </ShelfItem>
              ))}
            </Shelf>
          ))}

          <Shelf title="Top rated across Nexaris" href="/products?sort=rating">
            {topRated(16).map((p) => (
              <ShelfItem key={p.id}>
                <ProductCard p={toCard(p)} />
              </ShelfItem>
            ))}
          </Shelf>

          <Shelf title="Best sellers" href="/products">
            {bestSellers(16).map((p) => (
              <ShelfItem key={p.id}>
                <ProductCard p={toCard(p)} />
              </ShelfItem>
            ))}
          </Shelf>

          <Shelf title="New arrivals" href="/products?sort=newest">
            {newArrivals(16).map((p) => (
              <ShelfItem key={p.id}>
                <ProductCard p={toCard(p)} />
              </ShelfItem>
            ))}
          </Shelf>

          <RecentlyViewed />
        </div>
      </main>
    </>
  );
}
