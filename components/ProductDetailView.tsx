'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Image as ImageIcon,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ZoomIn,
} from 'lucide-react';
import { formatUSD, PRODUCTS, type Product } from '@/lib/catalog';
import { useStore } from '@/components/StoreProvider';
import { ProductVisual } from '@/components/ProductVisual';
import { MagneticWrap } from '@/components/MagneticButton';
import { getFlavorAccentHex } from '@/lib/flavorColors';

const Ironveil3DShowroom = dynamic(
  () => import('@/components/Ironveil3DShowroom').then((m) => m.Ironveil3DShowroom),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-obsidian border border-outline-variant rounded-lg">
        <span className="text-xs uppercase tracking-[0.22em] text-on-surface-variant">
          Loading 3D Vessel...
        </span>
      </div>
    ),
  }
);

const REVIEWS = [
  {
    id: 'r1',
    stars: 5,
    title: 'Mixes clean in cold water',
    body: 'Obsidian Cocoa tastes like dark cacao without artificial sweetener aftertaste. Zero bloating before morning squats.',
    author: 'Marcus T. · Dec 2026',
  },
  {
    id: 'r2',
    stars: 5,
    title: 'COA check sold me',
    body: 'Checked lot #IV-2026-084 right on the site. Worth paying for transparency when you take two scoops every day.',
    author: 'Hannah L. · Nov 2026',
  },
  {
    id: 'r3',
    stars: 4,
    title: 'Cold Brew flavor is sharp',
    body: 'Great in oats and post-session shakes. Would love a 5lb bag option for heavy training blocks.',
    author: 'Devon R. · Nov 2026',
  },
];

export function ProductDetailView({ product }: { product: Product }) {
  const { addToCart, addProductById, addRecommendedBundle, playWhoosh } = useStore();

  const gallery =
    product.gallery && product.gallery.length > 0
      ? product.gallery
      : [{ src: product.image, visualVariant: product.visualVariant, label: product.name }];

  const [viewMode, setViewMode] = useState<'3d' | 'gallery'>('3d');
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [flavorIdx, setFlavorIdx] = useState(0);
  const [purchaseMode, setPurchaseMode] = useState<'sub' | 'once'>('sub');
  const [qty, setQty] = useState(1);
  const [expandedPanel, setExpandedPanel] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | '5' | '4'>('all');
  const [justAdded, setJustAdded] = useState(false);

  const activeFlavor = product.flavors[flavorIdx] || product.flavors[0];
  const activeMedia = gallery[galleryIdx] || gallery[0];
  const unitPrice = purchaseMode === 'sub' ? product.subPrice : product.price;
  const activeAccentHex = getFlavorAccentHex(activeFlavor?.name);
  const primaryMetric = product.details[0] || {
    label: 'Serving Size',
    value: product.servingSize,
  };

  const filteredReviews =
    reviewFilter === 'all'
      ? REVIEWS
      : REVIEWS.filter((r) => String(r.stars) === reviewFilter);

  const crossSell = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAdd = () => {
    addToCart(
      {
        key: `${product.id}-${activeFlavor.key}-${purchaseMode}`,
        productId: product.id,
        name: product.name,
        flavor: activeFlavor.name,
        price: unitPrice,
        image: product.image,
        visualVariant: product.visualVariant,
        isSubscription: purchaseMode === 'sub',
      },
      qty
    );
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <div className="pb-20 lg:pb-0">
      {/* Mobile Contextual Header Bar */}
      <div className="lg:hidden bg-surface-container-low border-b border-outline-variant px-4 py-2.5 flex items-center justify-between text-xs">
        <Link
          href="/#shop"
          className="inline-flex items-center gap-1.5 uppercase tracking-wider text-bone"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Shop</span>
        </Link>
        <span className="text-secondary tabular-nums">★ {product.rating}</span>
      </div>

      {/* Breadcrumb & Hero Product Split */}
      <section className="bg-obsidian/48 py-8 lg:py-14 px-4 lg:px-8 border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-6 lg:gap-8">
          <nav
            aria-label="Breadcrumb"
            className="hidden lg:flex items-center gap-2 text-xs uppercase tracking-wider text-on-surface-variant"
          >
            <Link href="/" className="hover:text-bone">
              Home
            </Link>
            <span>/</span>
            <Link href="/#shop" className="hover:text-bone">
              {product.category}
            </Link>
            <span>/</span>
            <span className="text-primary">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left 3D Showroom / Studio Gallery */}
            <div className="lg:col-span-6 lg:sticky lg:top-24 flex flex-col gap-4">
              {/* Segmented View Toggle */}
              <div
                role="tablist"
                aria-label="Product presentation mode"
                className="inline-flex self-start p-1 rounded-md bg-surface-container border border-outline-variant gap-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === '3d'}
                  onClick={() => {
                    setViewMode('3d');
                    playWhoosh();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
                    viewMode === '3d'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-bone'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  <span>3D Showroom</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'gallery'}
                  onClick={() => {
                    setViewMode('gallery');
                    playWhoosh();
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-colors ${
                    viewMode === 'gallery'
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-bone'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Studio Gallery</span>
                </button>
              </div>

              {viewMode === '3d' ? (
                <div className="relative rounded-lg bg-obsidian border border-outline-variant overflow-hidden h-[380px] sm:h-[460px] lg:h-[540px] shadow-2xl">
                  <Ironveil3DShowroom
                    mode="showroom"
                    title={product.name}
                    subtitle={product.subtitle}
                    flavor={activeFlavor.name}
                    accentHex={activeAccentHex}
                    metricValue={primaryMetric.value}
                    metricLabel={primaryMetric.label}
                    lotCode={product.lotCode}
                    servings={product.servings}
                    showDock={true}
                  />
                </div>
              ) : (
                <div className="group relative rounded-lg bg-surface-container border border-outline-variant overflow-hidden aspect-[4/3] lg:aspect-[4/4]">
                  <ProductVisual
                    src={activeMedia.src}
                    visualVariant={activeMedia.visualVariant}
                    alt={activeMedia.label}
                    className="transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded bg-obsidian/90 border border-outline-variant text-[11px] uppercase tracking-wider text-secondary">
                    {galleryIdx === 0
                      ? `Lab Verified · Lot #${product.lotCode}`
                      : activeMedia.label}
                  </div>
                  <div className="hidden sm:flex absolute bottom-4 right-4 px-2.5 py-1 rounded bg-obsidian/85 border border-outline-variant items-center gap-1.5 text-[11px] uppercase text-on-surface-variant">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Hover to Zoom</span>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                {gallery.map((item, idx) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      setGalleryIdx(idx);
                      setViewMode('gallery');
                      playWhoosh();
                    }}
                    aria-label={item.label}
                    className={`rounded-md overflow-hidden h-20 sm:h-24 bg-surface-container border-2 transition-colors ${
                      viewMode === 'gallery' && idx === galleryIdx
                        ? 'border-primary'
                        : 'border-outline-variant hover:border-bone'
                    }`}
                  >
                    <ProductVisual
                      src={item.src}
                      visualVariant={item.visualVariant}
                      alt={item.label}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right Contiguous Purchase Module */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-4 text-xs">
                  <span className="uppercase tracking-[0.2em] text-primary">
                    {product.subtitle}
                  </span>
                  <a
                    href="#reviews"
                    className="text-on-surface-variant hover:text-bone tabular-nums"
                  >
                    ★ {product.rating} ({product.reviews} Verified Reviews)
                  </a>
                </div>
                <h1 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none">
                  {product.name}
                </h1>
                <p className="text-base lg:text-lg text-on-surface-variant leading-relaxed mt-1">
                  {product.description}
                </p>
              </div>

              {/* Flavor Swatches */}
              <div className="flex flex-col gap-3 p-4 rounded-md bg-surface-container border border-outline-variant">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-wider text-on-surface-variant">
                    Flavor / Option
                  </span>
                  <span className="font-semibold text-bone">{activeFlavor.name}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.flavors.map((fl, idx) => (
                    <button
                      key={fl.key}
                      type="button"
                      aria-pressed={idx === flavorIdx}
                      onClick={() => {
                        setFlavorIdx(idx);
                        playWhoosh();
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                        idx === flavorIdx
                          ? 'bg-primary text-on-primary'
                          : 'bg-surface-container-high border border-outline-variant text-bone hover:border-bone'
                      }`}
                    >
                      <span className={`w-3 h-3 rounded-full ${fl.swatchClass}`} />
                      <span>{fl.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Purchase Mode */}
              <div className="flex flex-col gap-2.5">
                <label
                  className={`flex items-center justify-between p-4 rounded-md bg-surface-container cursor-pointer transition-colors ${
                    purchaseMode === 'sub'
                      ? 'border-2 border-primary'
                      : 'border border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="purchase-mode"
                      value="sub"
                      checked={purchaseMode === 'sub'}
                      onChange={() => setPurchaseMode('sub')}
                      className="accent-primary"
                    />
                    <div>
                      <span className="text-sm font-semibold text-bone block">
                        Subscribe &amp; Save 15%
                      </span>
                      <span className="text-xs text-on-surface-variant">
                        Deliver every 30 days · Cancel anytime
                      </span>
                    </div>
                  </div>
                  <span className="text-lg font-semibold text-secondary tabular-nums">
                    {formatUSD(product.subPrice)}
                  </span>
                </label>

                <label
                  className={`flex items-center justify-between p-4 rounded-md bg-surface-container cursor-pointer transition-colors ${
                    purchaseMode === 'once'
                      ? 'border-2 border-primary'
                      : 'border border-outline-variant hover:border-outline'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="purchase-mode"
                      value="once"
                      checked={purchaseMode === 'once'}
                      onChange={() => setPurchaseMode('once')}
                      className="accent-primary"
                    />
                    <div>
                      <span className="text-sm font-semibold text-bone block">
                        One-Time Purchase
                      </span>
                      <span className="text-xs text-on-surface-variant tabular-nums">
                        In stock ({product.stock} ready to ship)
                      </span>
                    </div>
                  </div>
                  <span className="text-lg font-semibold text-bone tabular-nums">
                    {formatUSD(product.price)}
                  </span>
                </label>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="flex items-center gap-3">
                <div className="inline-flex items-center rounded border border-outline-variant bg-surface-container h-14">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-11 h-full flex items-center justify-center text-bone hover:text-primary"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => q + 1)}
                    className="w-11 h-full flex items-center justify-center text-bone hover:text-primary"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <MagneticWrap className="flex-1">
                  <button
                    type="button"
                    onClick={handleAdd}
                    className={`chrome-sheen w-full h-14 inline-flex items-center justify-center gap-2.5 px-6 rounded text-sm font-semibold uppercase tracking-wider transition-all duration-200 tabular-nums ${
                      justAdded
                        ? 'bg-secondary text-on-secondary scale-[1.01]'
                        : 'bg-primary text-on-primary hover:scale-[1.01]'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Added to Stack</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Cart — {formatUSD(unitPrice * qty)}</span>
                      </>
                    )}
                  </button>
                </MagneticWrap>
              </div>

              {/* Lab Verify Link */}
              <Link
                href={`/batch?lot=${product.lotCode}`}
                className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-secondary hover:underline self-start tabular-nums"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Inspect Lot #{product.lotCode} Lab Report</span>
              </Link>

              {/* Dynamic Nutrition Facts Panel */}
              <div className="rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                  <div>
                    <h2 className="font-display text-3xl uppercase text-bone leading-none">
                      Nutrition Facts
                    </h2>
                    <span className="text-xs text-on-surface-variant tabular-nums mt-1 block">
                      Serving Size: {product.servingSize} · {product.servings}
                    </span>
                  </div>
                  <span className="font-display text-4xl text-primary tabular-nums leading-none">
                    {activeFlavor.kcal}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-3 text-center py-2 border-b border-outline-variant">
                  <div>
                    <span className="text-xl font-semibold text-bone tabular-nums block">
                      {activeFlavor.protein}
                    </span>
                    <span className="text-[11px] uppercase text-on-surface-variant">
                      Protein
                    </span>
                  </div>
                  <div>
                    <span className="text-xl font-semibold text-bone tabular-nums block">
                      {activeFlavor.carbs}
                    </span>
                    <span className="text-[11px] uppercase text-on-surface-variant">
                      Carbs
                    </span>
                  </div>
                  <div>
                    <span className="text-xl font-semibold text-bone tabular-nums block">
                      {activeFlavor.fat}
                    </span>
                    <span className="text-[11px] uppercase text-on-surface-variant">
                      Fat
                    </span>
                  </div>
                  <div>
                    <span className="text-xl font-semibold text-secondary tabular-nums block">
                      {activeFlavor.sugar}
                    </span>
                    <span className="text-[11px] uppercase text-on-surface-variant">
                      Sugar
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  aria-expanded={expandedPanel}
                  onClick={() => setExpandedPanel((v) => !v)}
                  className="flex items-center justify-between w-full text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
                >
                  <span>
                    {expandedPanel
                      ? 'Collapse Full Amino & Ingredient Panel'
                      : 'Expand Full Amino & Ingredient Panel'}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      expandedPanel ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {expandedPanel && (
                  <div className="flex flex-col gap-2.5 pt-3 border-t border-outline-variant text-sm text-on-surface-variant">
                    {product.details.map((row) => (
                      <div key={row.label} className="flex justify-between tabular-nums">
                        <span>{row.label}</span>
                        <span className="text-bone font-medium">{row.value}</span>
                      </div>
                    ))}
                    <p className="pt-3 text-xs leading-relaxed text-on-surface-variant">
                      {activeFlavor.ingredients}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How to Use 3-Step Protocol */}
      <section className="bg-surface-container-low/60 py-16 lg:py-24 px-4 lg:px-8 border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Daily Protocol
            </span>
            <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
              How to use.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {product.protocol.map((step) => (
              <div
                key={step.step}
                className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col gap-3"
              >
                <span className="font-display text-5xl text-primary tabular-nums leading-none">
                  {step.step}
                </span>
                <h3 className="text-lg font-semibold text-bone">{step.title}</h3>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section
        id="reviews"
        className="bg-obsidian/52 py-16 lg:py-24 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                {product.reviews} Verified Buyers
              </span>
              <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
                Lifter Reviews.
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {[
                { key: 'all', label: `All (${product.reviews})` },
                { key: '5', label: '5 Stars' },
                { key: '4', label: '4 Stars' },
              ].map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setReviewFilter(btn.key as 'all' | '5' | '4')}
                  className={`px-4 py-2 rounded-md text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    reviewFilter === btn.key
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-bone hover:border-bone'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className="rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-primary">
                      {'★'.repeat(rev.stars)}
                      {'☆'.repeat(5 - rev.stars)}
                    </span>
                    <span className="text-secondary">Verified Buyer</span>
                  </div>
                  <h3 className="text-lg font-semibold text-bone">{rev.title}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    &ldquo;{rev.body}&rdquo;
                  </p>
                </div>
                <span className="text-xs text-on-surface-variant">{rev.author}</span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Bought Together */}
      <section className="bg-surface-container-low/62 py-16 lg:py-24 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Complete the Stack
              </span>
              <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
                Frequently bought together.
              </h2>
            </div>
            <button
              type="button"
              onClick={addRecommendedBundle}
              className="px-6 py-3.5 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider self-start tabular-nums"
            >
              Add Stack to Cart — $122.00
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {crossSell.map((item) => (
              <article
                key={item.id}
                className="rounded-md bg-surface-container border border-outline-variant p-4 flex items-center gap-4"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="w-20 h-20 rounded overflow-hidden shrink-0 bg-obsidian block"
                >
                  <ProductVisual
                    src={item.image}
                    visualVariant={item.visualVariant}
                    alt={item.name}
                  />
                </Link>
                <div className="flex-1 min-w-0 flex flex-col gap-1">
                  <Link
                    href={`/products/${item.slug}`}
                    className="text-sm font-semibold text-bone hover:text-primary truncate"
                  >
                    {item.name}
                  </Link>
                  <span className="text-xs text-on-surface-variant tabular-nums">
                    {formatUSD(item.price)} · {item.servings}
                  </span>
                  <button
                    type="button"
                    onClick={() => addProductById(item.id)}
                    className="self-start text-xs font-semibold uppercase text-primary hover:underline mt-0.5"
                  >
                    + Add
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Sticky Mobile Purchase Bar (<= 15% mobile height) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-surface-container/95 backdrop-blur-md border-t border-outline-variant px-4 flex items-center justify-between gap-4">
        <div className="flex flex-col leading-tight">
          <span className="text-base font-semibold text-bone tabular-nums">
            {formatUSD(unitPrice * qty)}
          </span>
          <span className="text-[11px] text-secondary">
            {purchaseMode === 'sub' ? 'Subscribe & Save 15%' : 'One-Time Purchase'}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="flex-1 max-w-[200px] h-11 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
