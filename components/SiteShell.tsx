'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Menu,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Store,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatUSD, HERO_IMAGE, PRODUCTS } from '@/lib/catalog';
import { useStore } from '@/components/StoreProvider';
import dynamic from 'next/dynamic';
import { ProductVisual } from '@/components/ProductVisual';
import { BrandIntroCurtain } from '@/components/BrandIntroCurtain';

const IronveilUniverseBackdrop = dynamic(
  () => import('@/components/IronveilUniverseBackdrop').then((m) => m.IronveilUniverseBackdrop),
  { ssr: false }
);

const NAV_LINKS = [
  { href: '/#shop', label: 'Shop' },
  { href: '/#formula', label: 'Science' },
  { href: '/#results', label: 'Results' },
  { href: '/#athletes', label: 'Athletes' },
  { href: '/batch', label: 'Batch Portal' },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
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
    addProductById,
    updateQty,
    removeItem,
    clearCart,
    applyPromo,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [scrollDepth, setScrollDepth] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState<'idle' | 'applied' | 'error'>('idle');
  const [orderConfirmed, setOrderConfirmed] = useState<string | null>(null);
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollDepth(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!isSearchOpen);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setFilmOpen(false);
        setCartOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setSearchOpen, setFilmOpen, setCartOpen]);

  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [isSearchOpen]);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;
    const onMove = (e: PointerEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const searchHits = PRODUCTS.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.summary.toLowerCase().includes(q)
    );
  });

  const shippingPct = Math.min(100, (subtotal / 75) * 100);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = applyPromo(promoInput);
    setPromoStatus(ok ? 'applied' : 'error');
  };

  const handleCheckout = () => {
    const code = `IV-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderConfirmed(code);
  };

  const handleFinishOrder = () => {
    clearCart();
    setOrderConfirmed(null);
    setPromoInput('');
    setPromoStatus('idle');
    setCartOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-bone pb-16 lg:pb-0 relative">
      {/* Persistent Scroll-Driven 3D Digital Universe Backdrop */}
      <IronveilUniverseBackdrop />

      <BrandIntroCurtain />

      {/* Custom Ember Cursor (fine pointer desktop only) */}
      <div
        ref={cursorRef}
        className="hidden lg:block fixed top-0 left-0 w-2.5 h-2.5 -ml-[5px] -mt-[5px] rounded-full bg-primary pointer-events-none z-50 transition-transform duration-100"
        aria-hidden="true"
      />

      {/* Animated Add-to-Cart Toast */}
      {lastAddedLabel && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto z-[60] cart-toast-enter pointer-events-none"
        >
          <div className="flex items-center gap-3 px-4 py-3 rounded-md bg-surface-container-high border border-primary/50 shadow-2xl">
            <CheckCircle2 className="w-4 h-4 text-secondary shrink-0" />
            <div className="text-xs leading-tight">
              <span className="uppercase tracking-[0.16em] text-secondary block font-semibold">
                Added to Stack
              </span>
              <span className="text-bone font-medium">{lastAddedLabel}</span>
            </div>
          </div>
        </div>
      )}

      {/* Announcement Bar */}
      <div className="relative z-30 bg-surface-container-low border-b border-outline-variant py-1.5 px-4 text-center">
        <p className="text-xs tracking-widest uppercase text-on-surface-variant whitespace-nowrap overflow-hidden text-ellipsis">
          Free shipping over $75 · Lab-tested every batch · Zero proprietary blends
        </p>
      </div>

      {/* Main Sticky Header */}
      <header
        className={`sticky top-0 z-30 transition-colors duration-200 border-b ${
          scrolled || pathname !== '/'
            ? 'bg-obsidian/88 backdrop-blur-md border-outline-variant'
            : 'bg-obsidian/45 backdrop-blur-sm border-transparent'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <Link
            href="/"
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary rounded"
          >
            <span className="inline-flex w-7 h-7 items-center justify-center rounded-sm bg-primary text-on-primary font-display text-lg leading-none">
              IV
            </span>
            <span className="font-display text-2xl tracking-wider text-bone leading-none">
              IRONVEIL
            </span>
          </Link>

          {/* Zone 2: Primary Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/batch'
                  ? pathname === '/batch'
                  : pathname === '/products/whey-isolate-01' && link.href === '/#shop';
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors hover:text-bone ${
                    isActive ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Utility Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleSound}
              aria-label="Toggle cinematic sound"
              aria-pressed={soundEnabled}
              className="hidden sm:inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant bg-surface-container text-on-surface-variant hover:text-bone hover:border-outline transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search supplements (Ctrl+K)"
              className="inline-flex items-center gap-2 px-3 h-10 rounded border border-outline-variant bg-surface-container text-on-surface-variant hover:text-bone hover:border-outline transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline text-xs font-medium uppercase tracking-wider">
                Search
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Open shopping cart"
              className="chrome-sheen inline-flex items-center gap-2 px-3.5 h-10 rounded bg-primary text-on-primary font-semibold text-sm transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="tabular-nums">{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded border border-outline-variant bg-surface-container text-bone hover:border-outline transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
        {/* Spatial Scroll Depth Progress Laser */}
        <div
          className="h-[2px] w-full bg-transparent overflow-hidden pointer-events-none"
          aria-hidden="true"
        >
          <div
            className={`h-full transition-[width] duration-150 ${
              pathname?.startsWith('/batch') ? 'bg-secondary' : 'bg-primary'
            }`}
            style={{ width: `${scrollDepth}%` }}
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 min-h-screen relative z-10">{children}</main>

      {/* Final Credits Footer */}
      <footer className="relative z-10 bg-obsidian/78 pt-20 pb-12 px-4 lg:px-8 border-t border-outline-variant">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-12">
          <div className="text-center flex flex-col items-center gap-3 py-12 border-b border-outline-variant">
            <span className="text-xs font-medium uppercase tracking-[0.22em] text-primary">
              The End.
            </span>
            <p className="font-editorial italic text-3xl sm:text-5xl text-bone">
              Your next set starts now.
            </p>
            <div className="font-display text-6xl sm:text-8xl lg:text-[120px] leading-none tracking-tight text-bone/90 select-none mt-2">
              IRONVEIL
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 text-on-surface-variant text-xs font-medium uppercase tracking-wider">
            <div className="flex flex-wrap items-center gap-6">
              <Link href="/#shop" className="hover:text-bone transition-colors whitespace-nowrap">
                Shop
              </Link>
              <Link href="/products/whey-isolate-01" className="hover:text-bone transition-colors whitespace-nowrap">
                Whey Isolate 01
              </Link>
              <Link href="/batch" className="hover:text-bone transition-colors whitespace-nowrap">
                Batch Portal
              </Link>
              <Link href="/#faq" className="hover:text-bone transition-colors whitespace-nowrap">
                Support
              </Link>
              <Link href="/#faq" className="hover:text-bone transition-colors whitespace-nowrap">
                Shipping
              </Link>
              <Link href="/#faq" className="hover:text-bone transition-colors whitespace-nowrap">
                Returns
              </Link>
            </div>
            <span className="tabular-nums">© 2026 IRONVEIL Performance Labs</span>
          </div>

          <p className="text-xs text-on-surface-variant max-w-4xl leading-relaxed">
            These statements have not been evaluated by a health authority. Products are not intended to diagnose, treat, cure, or prevent any disease. Consult a doctor before use, especially if you are pregnant, nursing, under 18, or taking medication.
          </p>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      {pathname.startsWith('/products/') ? null : (
        <nav
          aria-label="Mobile bottom navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-2 grid grid-cols-4 gap-1 text-center"
        >
          <Link
            href="/#shop"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              pathname === '/' ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <Store className="w-5 h-5" />
            <span>Shop</span>
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-on-surface-variant"
          >
            <Search className="w-5 h-5" />
            <span>Search</span>
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-on-surface-variant"
          >
            <ShoppingBag className="w-5 h-5" />
            <span className="tabular-nums">Cart ({cartCount})</span>
          </button>
          <Link
            href="/batch"
            className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${
              pathname === '/batch' ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span>Batch</span>
          </Link>
        </nav>
      )}

      {/* Full-Screen Mobile Menu */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="lg:hidden fixed inset-0 z-50 bg-obsidian p-6 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-4">
            <span className="font-display text-2xl tracking-wider text-bone">
              IRONVEIL
            </span>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="w-10 h-10 rounded border border-outline-variant flex items-center justify-center text-bone"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="flex flex-col gap-5 my-auto">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-4xl uppercase text-bone hover:text-primary transition-colors"
            >
              Home
            </Link>
            <Link
              href="/#shop"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-4xl uppercase text-bone hover:text-primary transition-colors"
            >
              Shop All
            </Link>
            <Link
              href="/products/whey-isolate-01"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-4xl uppercase text-bone hover:text-primary transition-colors"
            >
              Whey Isolate 01
            </Link>
            <Link
              href="/batch"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-4xl uppercase text-primary"
            >
              Batch Portal
            </Link>
          </nav>
          <p className="text-xs uppercase tracking-widest text-on-surface-variant">
            Forged for the heavy sets.
          </p>
        </div>
      )}

      {/* Shopping Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setCartOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Shopping Cart"
            className="relative z-10 w-full max-w-md bg-surface-container border-l border-outline-variant p-6 sm:p-8 flex flex-col justify-between h-full shadow-2xl"
          >
            <div className="flex flex-col gap-6 overflow-y-auto pr-1">
              <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                <h2 className="font-display text-3xl uppercase text-bone">
                  Your Stack
                </h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="w-10 h-10 rounded border border-outline-variant flex items-center justify-center text-bone hover:border-primary transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {orderConfirmed ? (
                <div className="py-12 flex flex-col items-center text-center gap-4">
                  <CheckCircle2 className="w-12 h-12 text-secondary" />
                  <h3 className="font-display text-3xl uppercase text-bone">
                    Order Confirmed
                  </h3>
                  <p className="text-sm text-on-surface-variant max-w-xs">
                    Demo order <strong className="text-bone tabular-nums">{orderConfirmed}</strong> logged locally. Connect Stripe or Shopify Checkout for live fulfillment.
                  </p>
                  <button
                    type="button"
                    onClick={handleFinishOrder}
                    className="mt-2 px-6 py-3 rounded bg-primary text-on-primary text-sm font-semibold uppercase tracking-wider"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : (
                <>
                  {/* Free Shipping Progress */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs text-on-surface-variant tabular-nums">
                      {subtotal >= 75
                        ? 'Unlocked: Free Priority Shipping'
                        : `Add ${formatUSD(75 - subtotal)} for free priority shipping`}
                    </span>
                    <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                      <div
                        className="h-full bg-secondary transition-all duration-300"
                        style={{ width: `${shippingPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Items */}
                  <div className="flex flex-col gap-3">
                    {cart.length === 0 ? (
                      <div className="py-12 text-center flex flex-col items-center gap-3 text-on-surface-variant">
                        <ShoppingBag className="w-8 h-8 text-outline" />
                        <p className="text-sm">Your stack is empty. Pick your fuel to begin.</p>
                      </div>
                    ) : (
                      cart.map((item) => (
                        <div
                          key={item.key}
                          className="flex items-center gap-3 p-3 rounded bg-surface-container-low border border-outline-variant"
                        >
                          <div className="w-14 h-16 rounded overflow-hidden shrink-0 bg-obsidian">
                            <ProductVisual
                              src={item.image}
                              visualVariant={item.visualVariant}
                              alt={item.name}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-bone truncate">
                              {item.name}
                            </p>
                            {item.flavor && (
                              <p className="text-xs text-on-surface-variant truncate">
                                {item.flavor}
                                {item.isSubscription ? ' · Sub 15% Off' : ''}
                              </p>
                            )}
                            <p className="text-xs text-primary font-medium tabular-nums mt-0.5">
                              {formatUSD(item.price)}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 rounded border border-outline-variant flex items-center justify-center text-bone hover:border-bone"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-5 text-center text-xs tabular-nums">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQty(item.key, 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 rounded border border-outline-variant flex items-center justify-center text-bone hover:border-bone"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              className="ml-1 w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:text-error"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>

            {!orderConfirmed && (
              <div className="border-t border-outline-variant pt-5 flex flex-col gap-4">
                <form onSubmit={handlePromoSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try IRON15)"
                    className="flex-1 rounded bg-surface-container-low border border-outline-variant px-3 py-2 text-xs text-bone uppercase tracking-wider focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded border border-outline-variant text-xs font-medium uppercase tracking-wider text-bone hover:border-primary"
                  >
                    Apply
                  </button>
                </form>
                {promoStatus === 'error' && (
                  <p className="text-xs text-error">Invalid code. Try IRON15 for 15% off.</p>
                )}
                {promoCode && (
                  <div className="flex items-center justify-between text-xs text-secondary">
                    <span>Promo {promoCode} (-15%)</span>
                    <span className="tabular-nums">-{formatUSD(discountAmount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium uppercase tracking-wider text-on-surface-variant">
                    Subtotal
                  </span>
                  <span className="text-xl font-semibold text-bone tabular-nums">
                    {formatUSD(total)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={cart.length === 0}
                  onClick={handleCheckout}
                  className="w-full py-3.5 rounded bg-primary text-on-primary font-semibold text-sm uppercase tracking-wider disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-95 transition-opacity"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Search Modal (Cmd/Ctrl+K) */}
      {isSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search supplements"
          className="fixed inset-0 z-50 bg-obsidian/90 backdrop-blur-md p-4 sm:p-8 flex items-start justify-center pt-20 sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-lg bg-surface-container border border-outline-variant p-5 sm:p-6 flex flex-col gap-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-outline-variant pb-3">
              <Search className="w-5 h-5 text-primary shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search whey, creatine, pre-workout..."
                className="w-full bg-transparent text-bone text-lg focus:outline-none placeholder:text-on-surface-variant/70"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="text-on-surface-variant hover:text-bone p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5 max-h-80 overflow-y-auto">
              {searchHits.length === 0 ? (
                <p className="text-sm text-on-surface-variant py-6 text-center">
                  No supplements match &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                searchHits.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-4 p-2.5 rounded hover:bg-surface-container-high transition-colors"
                  >
                    <Link
                      href={`/products/${p.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="flex items-center gap-3 flex-1 min-w-0"
                    >
                      <div className="w-12 h-12 rounded overflow-hidden shrink-0 bg-obsidian">
                        <ProductVisual
                          src={p.image}
                          visualVariant={p.visualVariant}
                          alt={p.name}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-bone truncate">{p.name}</p>
                        <p className="text-xs text-on-surface-variant truncate">
                          {p.category} · {p.servings}
                        </p>
                      </div>
                    </Link>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-sm font-semibold text-primary tabular-nums">
                        {formatUSD(p.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          addProductById(p.id);
                          setSearchOpen(false);
                        }}
                        className="text-xs uppercase font-medium px-3 py-1.5 rounded bg-primary text-on-primary"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Brand Film Modal */}
      {isFilmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="IRONVEIL Brand Film"
          className="fixed inset-0 z-50 bg-obsidian/95 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
          onClick={() => setFilmOpen(false)}
        >
          <div
            className="w-full max-w-4xl rounded-lg bg-surface-container border border-outline-variant overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant">
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                IRONVEIL — Official Cut (2.39:1)
              </span>
              <button
                type="button"
                onClick={() => setFilmOpen(false)}
                aria-label="Close film modal"
                className="text-on-surface-variant hover:text-bone p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-video bg-obsidian relative flex items-center justify-center overflow-hidden">
              <img
                src={HERO_IMAGE}
                alt="IRONVEIL film reel"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-70 scale-105 transition-transform duration-1000"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/45 to-obsidian/30" />
              <div className="absolute inset-y-0 w-32 bg-gradient-to-r from-transparent via-ember/25 to-transparent speed-streak pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center justify-center gap-3 text-center p-6">
                <span className="text-xs uppercase tracking-[0.28em] text-secondary">
                  Lot #IV-2026 Campaign Reel
                </span>
                <span className="font-display text-4xl sm:text-6xl uppercase text-bone tracking-tight">
                  FORGED FOR THE HEAVY SETS.
                </span>
                <p className="text-sm text-on-surface-variant max-w-md">
                  Connect your MP4 or WebM campaign cut here for full theatrical playback.
                </p>
                <Link
                  href="/products/whey-isolate-01"
                  onClick={() => setFilmOpen(false)}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
                >
                  <span>Inspect Whey Isolate 01</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
