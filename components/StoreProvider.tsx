'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRODUCTS, type Product } from '@/lib/catalog';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  flavor?: string;
  price: number;
  qty: number;
  image?: string;
  visualVariant?: 'multivitamin' | 'mass-gainer';
  isSubscription?: boolean;
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  subtotal: number;
  promoCode: string | null;
  discountAmount: number;
  total: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isFilmOpen: boolean;
  soundEnabled: boolean;
  lastAddedLabel: string | null;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setFilmOpen: (open: boolean) => void;
  toggleSound: () => void;
  playWhoosh: () => void;
  addToCart: (item: Omit<CartItem, 'qty'>, qty?: number) => void;
  addProductById: (productId: string) => void;
  addRecommendedBundle: () => void;
  updateQty: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  applyPromo: (code: string) => boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);
const STORAGE_KEY = 'ironveil-cart-v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isFilmOpen, setFilmOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [lastAddedLabel, setLastAddedLabel] = useState<string | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const flashAdded = useCallback((label: string) => {
    setLastAddedLabel(label);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setLastAddedLabel(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setCart(parsed);
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart, hydrated]);

  const playWhoosh = useCallback(() => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(48, ctx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } catch {
      // ignore audio failures
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'qty'>, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.key === item.key);
        if (existing) {
          return prev.map((i) =>
            i.key === item.key ? { ...i, qty: i.qty + qty } : i
          );
        }
        return [...prev, { ...item, qty }];
      });
      playWhoosh();
      flashAdded(item.flavor ? `${item.name} · ${item.flavor}` : item.name);
      setCartOpen(true);
    },
    [playWhoosh, flashAdded]
  );

  const addProductById = useCallback(
    (productId: string) => {
      const prod: Product | undefined = PRODUCTS.find((p) => p.id === productId);
      if (!prod) return;
      addToCart({
        key: prod.id,
        productId: prod.id,
        name: prod.name,
        flavor: prod.flavors[0]?.name,
        price: prod.price,
        image: prod.image,
        visualVariant: prod.visualVariant,
      });
    },
    [addToCart]
  );

  const addRecommendedBundle = useCallback(() => {
    const ids = ['whey-isolate-01', 'creatine-mono-02', 'recovery-electrolytes-04'];
    setCart((prev) => {
      let next = [...prev];
      for (const id of ids) {
        const prod = PRODUCTS.find((p) => p.id === id);
        if (!prod) continue;
        const existing = next.find((i) => i.key === prod.id);
        if (existing) {
          next = next.map((i) =>
            i.key === prod.id ? { ...i, qty: i.qty + 1 } : i
          );
        } else {
          next.push({
            key: prod.id,
            productId: prod.id,
            name: prod.name,
            flavor: prod.flavors[0]?.name,
            price: prod.price,
            qty: 1,
            image: prod.image,
            visualVariant: prod.visualVariant,
          });
        }
      }
      return next;
    });
    playWhoosh();
    flashAdded('Foundation Stack (3 Formulas)');
    setCartOpen(true);
  }, [playWhoosh, flashAdded]);

  const updateQty = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode(null);
  }, []);

  const applyPromo = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'IRON15') {
      setPromoCode('IRON15');
      return true;
    }
    return false;
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discountAmount = promoCode === 'IRON15' ? subtotal * 0.15 : 0;
  const total = Math.max(0, subtotal - discountAmount);

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        subtotal,
        promoCode,
        discountAmount,
        total,
        isCartOpen,
        isSearchOpen,
        isFilmOpen,
        soundEnabled,
        lastAddedLabel,
        setCartOpen,
        setSearchOpen,
        setFilmOpen,
        toggleSound,
        playWhoosh,
        addToCart,
        addProductById,
        addRecommendedBundle,
        updateQty,
        removeItem,
        clearCart,
        applyPromo,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
