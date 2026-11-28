import Link from 'next/link';
import { Logo } from './Logo';
import { DEPARTMENTS } from '@/lib/departments';

const COLUMNS = [
  {
    title: 'Get to know us',
    links: [
      { label: 'About Nexaris', href: '/sellers' },
      { label: 'Our sellers', href: '/sellers' },
      { label: 'Image credits', href: '/credits' },
    ],
  },
  {
    title: 'Shop',
    links: [
      { label: "Today's deals", href: '/deals' },
      { label: 'All products', href: '/products' },
      ...DEPARTMENTS.slice(0, 4).map((d) => ({ label: d.label, href: `/products?category=${d.slug}` })),
    ],
  },
  {
    title: 'Make money with us',
    links: [
      { label: 'Sell on Nexaris', href: '/register' },
      { label: 'Seller portal', href: '/seller/dashboard' },
    ],
  },
  {
    title: 'Let us help you',
    links: [
      { label: 'Your account', href: '/profile' },
      { label: 'Your orders', href: '/orders' },
      { label: 'Your wishlist', href: '/wishlist' },
      { label: 'Your cart', href: '/cart' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="store mt-auto text-white">
      <a href="#top" className="block bg-[#37475a] py-3.5 text-center text-sm hover:bg-[#485769]">
        Back to top
      </a>
      <div className="bg-nav2">
        <div className="mx-auto grid max-w-5xl grid-cols-2 gap-8 px-6 py-10 sm:grid-cols-4">
          {COLUMNS.map((c) => (
            <div key={c.title}>
              <h2 className="mb-3 text-base font-bold">{c.title}</h2>
              <ul className="space-y-2 text-sm text-white/75">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="hover:text-white hover:underline">{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-nav py-6">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-3 px-6 text-xs text-white/60 sm:flex-row sm:justify-between">
          <Logo />
          <p>Free delivery on every order · 7-day easy returns · Secure payments</p>
          <p>&copy; {new Date().getFullYear()} Nexaris Commerce</p>
        </div>
      </div>
    </footer>
  );
}
