'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { Bell, ChevronDown, Heart, LogOut, Menu, Package, Shield, ShoppingBag, Store, User as UserIcon, X } from 'lucide-react';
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
    <header className="store sticky top-0 z-50 w-full text-white shadow-[0_1px_0_rgba(0,0,0,0.25)]">
      {/* Main bar */}
      <div className="grain relative bg-[radial-gradient(120%_180%_at_85%_0%,#5c1729_0%,#2a0811_45%,#1a050b_100%)]">
        <div className="relative z-10 mx-auto flex h-16 max-w-[1500px] items-center gap-3 px-3 sm:gap-6 sm:px-6">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-full p-2 text-porcelain hover:bg-white/10 md:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-buy" aria-label="Nexaris home">
            <Logo />
          </Link>

          <div className="hidden flex-1 justify-center md:flex">
            <Suspense fallback={<div className="h-11 w-full max-w-2xl rounded-full bg-card" />}>
              <SearchBar className="max-w-2xl" />
            </Suspense>
          </div>

          <div className="ml-auto flex items-center gap-1 text-porcelain md:ml-0">
            {/* Account */}
            <div ref={accountRef} className="relative">
              {user ? (
                <button
                  type="button"
                  onClick={() => setAccountOpen((o) => !o)}
                  aria-expanded={accountOpen}
                  className="flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-white/10"
                >
                  <UserIcon className="h-[18px] w-[18px]" />
                  <span className="hidden max-w-28 truncate sm:inline">{firstName || 'Account'}</span>
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                </button>
              ) : (
                <Link href={`/login${pathname && pathname !== '/login' ? `?next=${encodeURIComponent(pathname)}` : ''}`} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm hover:bg-white/10">
                  <UserIcon className="h-[18px] w-[18px]" />
                  <span className="hidden sm:inline">Sign in</span>
                </Link>
              )}
              {accountOpen && user && (
                <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl bg-card py-2 text-sm text-ink shadow-2xl ring-1 ring-line">
                  <p className="px-4 pb-2 text-xs text-muted">
                    Signed in as <span className="font-medium text-ink">{user.email}</span>
                  </p>
                  {accountLinks.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className="flex items-center gap-2.5 px-4 py-2 hover:bg-plate">
                      <Icon className="h-4 w-4 text-muted" />
                      {label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-2.5 border-t border-line px-4 pt-2.5 pb-1 text-left hover:text-deal"
                  >
                    <LogOut className="h-4 w-4 text-muted" /> Sign out
                  </button>
                </div>
              )}
            </div>

            <Link href="/wishlist" aria-label="Wishlist" className="hidden rounded-full p-2.5 hover:bg-white/10 sm:block">
              <Heart className="h-[18px] w-[18px]" />
            </Link>
            <Link href="/orders" aria-label="Orders" className="hidden rounded-full p-2.5 hover:bg-white/10 lg:block">
              <Package className="h-[18px] w-[18px]" />
            </Link>

            <Link
              href="/cart"
              aria-label={`Cart, ${cartCount} items`}
              className="relative ml-1 flex items-center gap-2 rounded-full bg-porcelain px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-white"
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <span className="hidden sm:inline">Bag</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-buy px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            </Link>
          </div>
        </div>
        <div className="relative z-10 px-3 pb-3 md:hidden">
          <Suspense fallback={<div className="h-11 rounded-full bg-card" />}>
            <SearchBar />
          </Suspense>
        </div>
      </div>

      {/* Department bar */}
      <nav aria-label="Departments" className="border-b border-white/5 bg-nav2">
        <div className="no-scrollbar mx-auto flex h-11 max-w-[1500px] items-center gap-1 overflow-x-auto px-3 text-[13px] whitespace-nowrap text-porcelain/85 sm:px-6 lg:justify-center">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium text-porcelain hover:bg-white/10"
          >
            <Menu className="h-4 w-4" /> All categories
          </button>
          <Link href="/deals" className="rounded-full px-3 py-1.5 font-medium text-[#ff8a80] hover:bg-white/10">Today&apos;s Deals</Link>
          {QUICK_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-porcelain">
              {l.label}
            </Link>
          ))}
          <Link href="/sellers" className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-porcelain">Sell on Nexaris</Link>
        </div>
      </nav>

      {/* Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-black/60" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-card text-ink shadow-2xl">
            <div className="flex items-center gap-2 bg-nav2 px-5 py-4 text-lg font-bold text-white">
              <UserIcon className="h-6 w-6 rounded-full bg-white/20 p-0.5" />
              {user ? `Hello, ${firstName || 'there'}` : 'Hello, sign in'}
              <button type="button" onClick={() => setMenuOpen(false)} className="ml-auto rounded p-1 hover:bg-white/10" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="px-5 pt-4 pb-1 text-base font-bold">Shop by department</p>
            {DEPARTMENTS.map((d) => (
              <Link key={d.slug} href={`/products?category=${d.slug}`} className="px-5 py-2.5 text-sm hover:bg-plate">
                {d.label}
              </Link>
            ))}
            <hr className="my-2 border-line" />
            <p className="px-5 pt-2 pb-1 text-base font-bold">Help &amp; settings</p>
            {user ? (
              <>
                {accountLinks.map(({ href, label }) => (
                  <Link key={href} href={href} className="px-5 py-2.5 text-sm hover:bg-plate">{label}</Link>
                ))}
                <button type="button" onClick={logout} className="px-5 py-2.5 text-left text-sm hover:bg-plate">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="px-5 py-2.5 text-sm hover:bg-plate">Sign in</Link>
                <Link href="/register" className="px-5 py-2.5 text-sm hover:bg-plate">Create account</Link>
              </>
            )}
            <Link href="/sellers" className="px-5 py-2.5 text-sm hover:bg-plate">Sell on Nexaris</Link>
          </div>
        </div>
      )}
    </header>
  );
};
