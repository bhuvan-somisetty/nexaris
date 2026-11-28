'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { api } from '@/lib/api';

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  variantId: string | null;
  quantity: number;
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: string;
    images: Array<{ id: string; url: string; altText?: string }>;
    category: { id: string; name: string };
  };
  variant: {
    id: string;
    name: string;
    sku: string;
    price?: string | null;
  } | null;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
}

/** What a guest cart needs to show an item without asking the backend. */
export interface CartProductMeta {
  name: string;
  slug: string;
  price: number;
  image: string;
}

interface GuestItem extends CartProductMeta {
  productId: string;
  quantity: number;
}

interface CartContextType {
  cart: Cart | null;
  loading: boolean;
  isGuest: boolean;
  addToCart: (
    productId: string,
    variantId: string | null | undefined,
    quantity: number,
    meta?: CartProductMeta,
  ) => Promise<{ success: boolean; message?: string }>;
  updateQuantity: (itemId: string, quantity: number) => Promise<{ success: boolean; message?: string }>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_KEY = 'nexaris.guestCart';
const MAX_QTY = 10;

function readGuest(): GuestItem[] {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    return raw ? (JSON.parse(raw) as GuestItem[]) : [];
  } catch {
    return [];
  }
}

function writeGuest(items: GuestItem[]) {
  try {
    if (items.length) localStorage.setItem(GUEST_KEY, JSON.stringify(items));
    else localStorage.removeItem(GUEST_KEY);
  } catch {
    /* storage unavailable: the cart lives for this page view only */
  }
}

function guestCart(items: GuestItem[]): Cart {
  return {
    id: 'guest',
    userId: '',
    items: items.map((g) => ({
      id: `guest:${g.productId}`,
      cartId: 'guest',
      productId: g.productId,
      variantId: null,
      quantity: g.quantity,
      product: {
        id: g.productId,
        name: g.name,
        slug: g.slug,
        description: '',
        price: String(g.price),
        images: [{ id: g.productId, url: g.image }],
        category: { id: '', name: '' },
      },
      variant: null,
    })),
  };
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [guestItems, setGuestItems] = useState<GuestItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const isGuest = !user;

  const setGuest = useCallback((items: GuestItem[]) => {
    setGuestItems(items);
    writeGuest(items);
  }, []);

  const refreshCart = useCallback(async () => {
    if (!user || user.role !== 'CUSTOMER') {
      setCart(null);
      return;
    }
    try {
      setLoading(true);
      const res = await api.get('/cart');
      setCart(res.data);
    } catch (err) {
      console.error('Failed to fetch cart', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    setGuestItems(readGuest());
  }, []);

  // Signed-in customers: move anything added as a guest into the account cart.
  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'CUSTOMER') {
      setCart(null);
      return;
    }
    const pending = readGuest();
    (async () => {
      for (const g of pending) {
        try {
          await api.post('/cart/items', { productId: g.productId, variantId: null, quantity: g.quantity });
        } catch (err) {
          console.error('Failed to move guest cart item', err);
        }
      }
      if (pending.length) setGuest([]);
      await refreshCart();
    })();
  }, [user, authLoading, refreshCart, setGuest]);

  const addToCart: CartContextType['addToCart'] = async (productId, variantId, quantity, meta) => {
    if (!user) {
      if (!meta) return { success: false, message: 'Please sign in to add items to your cart.' };
      const items = readGuest();
      const existing = items.find((i) => i.productId === productId);
      if (existing) existing.quantity = Math.min(MAX_QTY, existing.quantity + quantity);
      else items.push({ productId, quantity: Math.min(MAX_QTY, quantity), ...meta });
      setGuest(items);
      return { success: true, message: 'Added to cart' };
    }
    if (user.role !== 'CUSTOMER') {
      return { success: false, message: 'Only customer accounts can make purchases.' };
    }
    try {
      const res = await api.post('/cart/items', { productId, variantId: variantId || null, quantity });
      setCart(res.data.cart);
      return { success: true, message: res.data.message || 'Added to cart' };
    } catch (err: any) {
      console.error(err);
      return { success: false, message: err.response?.data?.message || 'Failed to add item to cart.' };
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (itemId.startsWith('guest:')) {
      const pid = itemId.slice('guest:'.length);
      setGuest(readGuest().map((i) => (i.productId === pid ? { ...i, quantity: Math.max(1, Math.min(MAX_QTY, quantity)) } : i)));
      return { success: true };
    }
    try {
      const res = await api.put(`/cart/items/${itemId}`, { quantity });
      setCart(res.data.cart);
      return { success: true, message: res.data.message };
    } catch (err: any) {
      console.error(err);
      return { success: false, message: err.response?.data?.message || 'Failed to update quantity.' };
    }
  };

  const removeItem = async (itemId: string) => {
    if (itemId.startsWith('guest:')) {
      const pid = itemId.slice('guest:'.length);
      setGuest(readGuest().filter((i) => i.productId !== pid));
      return;
    }
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data);
    } catch (err) {
      console.error('Failed to remove cart item', err);
    }
  };

  const clearCart = async () => {
    if (!user) {
      setGuest([]);
      return;
    }
    try {
      const res = await api.delete('/cart');
      setCart(res.data);
    } catch (err) {
      console.error('Failed to clear cart', err);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart: isGuest ? guestCart(guestItems) : cart,
        loading,
        isGuest,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
