"use client";
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { addCartItem } from '@/lib/cart-items';
export const useCart = create(persist((set, get) => ({
  items: [],
  hydrated: false,
  markReady: () => set({ hydrated: true }),
  add: (product, quantity = 1) => {
    const currentItems = get().items;
    const nextItems = addCartItem(currentItems, product, quantity);
    if (nextItems === currentItems) return false;
    set({ items: nextItems });
    return true;
  },
  quantity: (slug, qty) => set(s => ({
    items: s.items.map(x => x.slug === slug ? { ...x, qty: Math.max(1, Math.min(99, x.stock, Math.floor(qty) || 1)) } : x)
  })),
  remove: slug => set(s => ({ items: s.items.filter(x => x.slug !== slug) })),
  clear: () => set({ items: [] })
}), {
  name: 'airwell-cart-v1',
  storage: createJSONStorage(() => localStorage),
  skipHydration: true,
  partialize: s => ({ items: s.items })
}));
