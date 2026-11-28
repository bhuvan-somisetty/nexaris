'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Bell, ChevronDown, Heart, LogOut, MapPin, Menu, Package, Shield, ShoppingCart, Store, User as UserIcon, X } from 'lucide-react';
import { api } from '../lib/api';
import { SearchBar } from './SearchBar';
import { Logo } from './store/Logo';
import { DEPARTMENTS, QUICK_LINKS } from '@/lib/departments';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const accountRef = useRef<HTMLDivElement>(null);

  const cartCount = cart?.items.reduce((n, i) => n + i.quantity, 0) ?? 0;
  const wishlistCount = wishlist?.items.length ?? 0;
  const firstName = user?.profile?.firstName;

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const res = await api.get('/notifications?page=1&limit=1&archived=false');
        setUnreadCount(res.data.unreadCount ?? 0);
      } catch {
        /* notifications are optional chrome */
      }
    };
    load();
    const id = setInterval(load, 60000);
    return () => clearInterval(id);
  }, [user]);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const accountLinks = [
    ...(user?.role === 'ADMIN' ? [{ href: '/admin/dashboard', label: 'Admin portal', icon: Shield }] : []),
    ...(user?.role === 'SELLER' ? [{ href: '/seller/dashboard', label: 'Seller portal', icon: Store }] : []),
    { href: '/profile', label: 'Your account', icon: UserIcon },
    { href: '/orders', label: 'Your orders', icon: Package },
    { href: '/wishlist', label: `Your wishlist${wishlistCount ? ` (${wishlistCount})` : ''}`, icon: Heart },
    { href: '/notifications', label: `Notifications${unreadCount ? ` (${unreadCount})` : ''}`, icon: Bell },
  ];

  return (
    <header className="store sticky top-0 z-50 w-full text-white">
      {/* Main bar */}
      <div className="bg-nav">
        <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-2 px-3 sm:gap-4 sm:px-4">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded p-1.5 hover:bg-white/10 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6" />
          </button>

          <Link href="/" className="shrink-0 rounded px-1 py-1 hover:outline hover:outline-1 hover:outline-white/70" aria-label="Nexaris home">
            <Logo />
          </Link>

          <div className="hidden shrink-0 items-center gap-1 rounded px-1.5 py-1 text-xs leading-tight hover:outline hover:outline-1 hover:outline-white/70 lg:flex">
            <MapPin className="h-4 w-4 text-white/80" />
            <span>
              <span className="block text-white/70">Deliver to</span>
              <span className="font-semibold">India</span>
            </span>
          </div>

          <div className="hidden flex-1 md:block">
            <Suspense fallback={<div className="h-10 rounded-md bg-white" />}>
              <SearchBar />
            </Suspense>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
            {/* Account */}
            <div ref={accountRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  className="flex items-center gap-1 rounded px-1.5 py-1 text-left text-xs leading-tight hover:outline hover:outline-1 hover:outline-white/70"
                >
                  <span>
                    <span className="block text-white/70">Hello, {firstName || 'there'}</span>
                    <span className="hidden font-semibold sm:block">Account &amp; Lists</span>
                  </span>
                  <ChevronDown className="h-3 w-3 text-white/70" />
                </button>
              ) : (
                <Link
                  href={`/login${pathname && pathname !== '/login' ? `?next=${encodeURIComponent(pathname)}` : ''}`}
                  className="block rounded px-1.5 py-1 text-xs leading-tight hover:outline hover:outline-1 hover:outline-white/70"
                >
                  <span className="block text-white/70">Hello, sign in</span>
                  <span className="hidden font-semibold sm:block">Account &amp; Lists</span>
                </Link>
              )}
              {accountOpen && user && (
                <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-md bg-white py-2 text-sm text-ink shadow-xl ring-1 ring-black/5">
                  <p className="px-4 pb-2 text-xs text-muted">
                    Signed in as <span className="font-medium text-ink">{user.email}</span>
                  </p>
                  {accountLinks.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className="flex items-center gap-2.5 px-4 py-2 hover:bg-gray-100">
                      <Icon className="h-4 w-4 text-gray-500" />
                      {label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-2.5 border-t border-gray-100 px-4 pt-2.5 pb-1 text-left hover:text-deal"
                  >
                    <LogOut className="h-4 w-4 text-gray-500" /> Sign out
                  </button>
                </div>
              )}
            </div>

            <Link
              href="/orders"
              className="hidden rounded px-1.5 py-1 text-xs leading-tight hover:outline hover:outline-1 hover:outline-white/70 lg:block"
            >
              <span className="block text-white/70">Returns</span>
              <span className="font-semibold">&amp; Orders</span>
            </Link>

            <Link
              href="/cart"
              aria-label={`Cart, ${cartCount} items`}
              className="relative flex items-end gap-1 rounded px-1.5 py-1 hover:outline hover:outline-1 hover:outline-white/70"
            >
              <span className="relative">
                <ShoppingCart className="h-7 w-7" />
                <span className="absolute -top-1.5 left-1/2 min-w-5 -translate-x-1/2 rounded-full bg-nav px-1 text-center text-sm font-bold leading-5 text-buy">
                  {cartCount}
                </span>
              </span>
              <span className="hidden text-sm font-semibold sm:inline">Cart</span>
            </Link>
          </div>
        </div>
        <div className="px-3 pb-2.5 md:hidden">
          <Suspense fallback={<div className="h-10 rounded-md bg-white" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>

      {/* Department bar */}
      <nav aria-label="Departments" className="bg-nav2">
        <div className="no-scrollbar mx-auto flex h-10 max-w-[1500px] items-center gap-1 overflow-x-auto px-2 text-sm whitespace-nowrap sm:px-3">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex items-center gap-1 rounded px-2 py-1 font-semibold hover:outline hover:outline-1 hover:outline-white/70"
          >
            <Menu className="h-4 w-4" /> All
          </button>
          <Link href="/deals" className="rounded px-2 py-1 hover:outline hover:outline-1 hover:outline-white/70">Today&apos;s Deals</Link>
          {QUICK_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded px-2 py-1 hover:outline hover:outline-1 hover:outline-white/70">
              {l.label}
            </Link>
          ))}
          <Link href="/sellers" className="rounded px-2 py-1 hover:outline hover:outline-1 hover:outline-white/70">Sell on Nexaris</Link>
        </div>
      </nav>

      {/* Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-white text-ink shadow-2xl">
            <div className="flex items-center gap-2 bg-nav2 px-5 py-4 text-lg font-bold text-white">
              <UserIcon className="h-6 w-6 rounded-full bg-white/20 p-0.5" />
              {user ? `Hello, ${firstName || 'there'}` : 'Hello, sign in'}
              <button type="button" onClick={() => setMenuOpen(false)} className="ml-auto rounded p-1 hover:bg-white/10" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="px-5 pt-4 pb-1 text-base font-bold">Shop by department</p>
            {DEPARTMENTS.map((d) => (
              <Link key={d.slug} href={`/products?category=${d.slug}`} className="px-5 py-2.5 text-sm hover:bg-gray-100">
                {d.label}
              </Link>
            ))}
            <hr className="my-2 border-gray-200" />
            <p className="px-5 pt-2 pb-1 text-base font-bold">Help &amp; settings</p>
            {user ? (
              <>
                {accountLinks.map(({ href, label }) => (
                  <Link key={href} href={href} className="px-5 py-2.5 text-sm hover:bg-gray-100">{label}</Link>
                ))}
                <button type="button" onClick={logout} className="px-5 py-2.5 text-left text-sm hover:bg-gray-100">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="px-5 py-2.5 text-sm hover:bg-gray-100">Sign in</Link>
                <Link href="/register" className="px-5 py-2.5 text-sm hover:bg-gray-100">Create account</Link>
              </>
            )}
            <Link href="/sellers" className="px-5 py-2.5 text-sm hover:bg-gray-100">Sell on Nexaris</Link>
          </div>
        </div>
      )}
    </header>
  );
};
