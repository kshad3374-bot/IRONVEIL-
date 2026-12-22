'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  GripVertical,
  PlayCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  ATHLETE_IMAGE,
  BATCH_RECORDS,
  FORMULA_HOTSPOTS,
  HERO_IMAGE,
  JOURNAL_ARTICLES,
  PRODUCTS,
  TESTIMONIALS,
  formatUSD,
} from '@/lib/catalog';
import { useStore } from '@/components/StoreProvider';
import dynamic from 'next/dynamic';
import { HeroCanvas } from '@/components/HeroCanvas';
import { ProductVisual } from '@/components/ProductVisual';
import { MagneticWrap } from '@/components/MagneticButton';
import { SpatialChapterRail } from '@/components/SpatialChapterRail';
import { getFlavorAccentHex } from '@/lib/flavorColors';

const Ironveil3DShowroom = dynamic(
  () => import('@/components/Ironveil3DShowroom').then((m) => m.Ironveil3DShowroom),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-obsidian border border-outline-variant rounded-lg">
        <span className="text-xs uppercase tracking-[0.22em] text-on-surface-variant">
          Initializing 3D Showroom...
        </span>
      </div>
    ),
  }
);

const CATEGORIES = ['All', 'Protein', 'Pre-Workout', 'Creatine', 'Recovery', 'Vitamins'] as const;

const QUIZ_STEPS = [
  {
    step: 1,
    question: 'Step 1 of 4: What is your primary training goal?',
    options: ['Strength & Power', 'Lean Muscle', 'Endurance & Output', 'Daily Recovery'],
  },
  {
    step: 2,
    question: 'Step 2 of 4: How many days per week do you train?',
    options: ['2–3 days / week', '4 days / week', '5–6 days / week', 'Two-a-days'],
  },
  {
    step: 3,
    question: 'Step 3 of 4: What is your training experience level?',
    options: ['Beginner (< 1 yr)', 'Intermediate (1–3 yrs)', 'Advanced (3+ yrs)', 'Competitive Athlete'],
  },
  {
    step: 4,
    question: 'Step 4 of 4: Any caffeine or flavor preference?',
    options: ['Standard Caffeine (250mg)', 'Low / Stim-Free', 'Rich Cocoa & Espresso', 'Bright Citrus'],
  },
];

const FAQ_ITEMS = [
  {
    q: "How do I verify my tub's lab test?",
    a: 'Locate the lot code stamped on the base of your container and enter it in our Batch Check section or the full Batch Portal to view potency, heavy metal, and microbial results.',
  },
  {
    q: 'When does free shipping apply?',
    a: 'All orders over $75 qualify for free priority shipping, as well as every Pro Stack and Elite subscription tier.',
  },
  {
    q: 'Can beginners use Creatine Monohydrate?',
    a: 'Yes. Creatine monohydrate is one of the most widely researched sports supplements. Take 5g daily with water or your post-training shake.',
  },
  {
    q: 'How do subscriptions work?',
    a: 'Subscribe & Save 15% ships every 30 days. Pause, swap flavors, or cancel anytime before the next billing cycle.',
  },
];

export function HomeInteractive() {
  const { addProductById, addToCart, addRecommendedBundle, setFilmOpen, playWhoosh } = useStore();
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Interactive states
  const [selectedFlavor, setSelectedFlavor] = useState('Obsidian Cocoa');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);
  const [batchInput, setBatchInput] = useState('IV-2026-084');
  const [activeBatchCode, setActiveBatchCode] = useState('IV-2026-084');
  const [batchError, setBatchError] = useState(false);
  const [scanPulseKey, setScanPulseKey] = useState(0);
  const [sliderPct, setSliderPct] = useState(50);
  const [isDraggingBA, setIsDraggingBA] = useState(false);
  const baRef = useRef<HTMLDivElement | null>(null);

  // Quiz
  const [quizStep, setQuizStep] = useState(0);
  const [quizGoal, setQuizGoal] = useState('Strength & Power');

  // Pricing
  const [isSubMode, setIsSubMode] = useState(true);

  // Testimonials
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  // FAQ
  const [faqQuery, setFaqQuery] = useState('');

  // Journal Reader Modal
  const [activeArticle, setActiveArticle] = useState<(typeof JOURNAL_ARTICLES)[number] | null>(null);

  // Inner Circle Flip Card
  const [circleEmail, setCircleEmail] = useState('');
  const [circleFlipped, setCircleFlipped] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Card specular spotlight + subtle 3D perspective tilt handler
  const handleCardMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    el.style.transform = `perspective(900px) rotateY(${(nx * 5).toFixed(2)}deg) rotateX(${(-ny * 4).toFixed(2)}deg) translateY(-3px)`;
  };

  const handleCardLeave = (e: React.MouseEvent<HTMLElement>) => {
    e.currentTarget.style.transform = '';
  };

  // GSAP + ScrollTrigger cinematic choreography
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 34,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power4.out',
        clearProps: 'transform',
      });

      gsap.to('.hero-media-parallax', {
        yPercent: 12,
        scale: 1.06,
        ease: 'none',
        scrollTrigger: {
          trigger: '#hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.from('.manifesto-word', {
        opacity: 0.2,
        stagger: 0.08,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#chapter-01',
          start: 'top 78%',
          end: 'bottom 58%',
          scrub: 0.8,
        },
      });

      gsap.utils.toArray<HTMLElement>('.reveal-chapter').forEach((el) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          scale: 0.985,
          duration: 0.85,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  // Testimonial rotation
  useEffect(() => {
    const id = window.setInterval(() => {
      setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  // Before/After pointer dragging
  useEffect(() => {
    if (!isDraggingBA) return;
    const handleMove = (e: PointerEvent) => {
      if (!baRef.current) return;
      const rect = baRef.current.getBoundingClientRect();
      const pct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
      setSliderPct(pct);
    };
    const handleUp = () => setIsDraggingBA(false);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [isDraggingBA]);

  const filteredProducts =
    activeCategory === 'All'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  const activeHotspot = FORMULA_HOTSPOTS[activeHotspotIdx];
  const activeBatch = BATCH_RECORDS[activeBatchCode] || BATCH_RECORDS['IV-2026-084'];

  const handleBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runBatchLookup(batchInput);
  };

  const runBatchLookup = (code: string) => {
    const clean = code.trim().toUpperCase();
    setBatchInput(clean);
    if (!BATCH_RECORDS[clean]) {
      setBatchError(true);
      return;
    }
    setBatchError(false);
    setActiveBatchCode(clean);
    setScanPulseKey((k) => k + 1);
    playWhoosh();
  };

  const selectedFlavorAccent = getFlavorAccentHex(selectedFlavor);

  const handleQuizChoice = (opt: string) => {
    if (quizStep === 0) setQuizGoal(opt);
    setQuizStep((prev) => prev + 1);
    playWhoosh();
  };

  const handleCircleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circleEmail.trim()) return;
    setCircleFlipped(true);
    playWhoosh();
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('IRON15').catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const filteredFaqs = FAQ_ITEMS.filter((item) => {
    const q = faqQuery.trim().toLowerCase();
    if (!q) return true;
    return item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q);
  });

  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  return (
    <div ref={rootRef} className="relative">
      <SpatialChapterRail />

      {/* 6.1 HERO SECTION */}
      <section
        id="hero"
        className="relative min-h-[600px] lg:min-h-[780px] flex items-end lg:items-center overflow-hidden bg-obsidian/45 border-b border-outline-variant"
      >
        {/* Background Media + Particle Field */}
        <div className="absolute inset-0">
          <img
            src={HERO_IMAGE}
            alt="Matte black IRONVEIL shaker bottle with suspended white protein powder cloud"
            referrerPolicy="no-referrer"
            className="hero-media-parallax w-full h-full object-cover object-center teal-orange-grade opacity-85"
          />
          <HeroCanvas />
          {/* Volumetric Atmospheric Smoke Drift Layers */}
          <div
            className="smoke-drift absolute -bottom-24 -left-24 w-[620px] h-[420px] rounded-full opacity-30"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(255,90,31,0.18) 0%, rgba(10,10,11,0) 70%)',
            }}
            aria-hidden="true"
          />
          <div
            className="smoke-drift-reverse absolute -top-16 right-0 w-[560px] h-[380px] rounded-full opacity-25"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(212,255,58,0.11) 0%, rgba(10,10,11,0) 72%)',
            }}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 w-40 bg-gradient-to-r from-transparent via-ember/15 to-transparent speed-streak pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-transparent lg:bg-gradient-to-r lg:from-obsidian lg:via-obsidian/80 lg:to-obsidian/35" />
          <div className="absolute inset-0 vignette-overlay" />
        </div>

        {/* 2.39:1 Letterbox Bars */}
        <div
          className="absolute top-0 inset-x-0 h-4 lg:h-6 bg-obsidian z-10 border-b border-outline-variant/40"
          aria-hidden="true"
        />
        <div
          className="absolute bottom-0 inset-x-0 h-4 lg:h-6 bg-obsidian z-10 border-t border-outline-variant/40"
          aria-hidden="true"
        />

        {/* Hero Foreground Split: Kinetic Copy + Live 3D Hero Vessel */}
        <div className="relative z-20 max-w-[1440px] mx-auto w-full px-4 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5 lg:gap-7">
            <p className="hero-stagger text-xs font-medium uppercase tracking-[0.22em] text-secondary">
              Feature Presentation · Lot #IV-2026
            </p>

            <h1 className="hero-stagger font-display text-5xl sm:text-7xl lg:text-[108px] lg:leading-[100px] uppercase text-bone tracking-tight text-balance">
              FORGED FOR THE{' '}
              <span className="font-editorial italic lowercase text-primary font-normal">
                heavy
              </span>{' '}
              SETS.
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-on-surface-variant max-w-xl leading-relaxed">
              Lab-tested supplements with every dose shown. Nothing hidden behind proprietary blends.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-3 pt-2">
              <MagneticWrap className="w-full sm:w-auto">
                <a
                  href="#shop"
                  className="chrome-sheen w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded bg-primary text-on-primary text-sm font-semibold uppercase tracking-wider transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Shop the Stack</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </MagneticWrap>

              <MagneticWrap className="w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setFilmOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded border border-outline-variant bg-surface-container/90 text-bone text-sm font-semibold uppercase tracking-wider transition-colors hover:border-bone hover:bg-surface-container-high"
                >
                  <PlayCircle className="w-4 h-4 text-primary" />
                  <span>Watch the Film</span>
                </button>
              </MagneticWrap>
            </div>
          </div>

          {/* Live Interactive 3D Hero Vessel Stage */}
          <div className="lg:col-span-5 hero-stagger">
            <div className="relative h-[320px] sm:h-[380px] lg:h-[500px] w-full rounded-lg overflow-hidden border border-outline-variant/80 bg-obsidian shadow-2xl">
              <Ironveil3DShowroom
                mode="hero"
                title="Whey Isolate 01"
                subtitle="Grass-Fed Formula"
                flavor={selectedFlavor}
                accentHex={selectedFlavorAccent}
                metricValue="25g"
                metricLabel="Whey Protein"
                lotCode="IV-2026-084"
                servings="30 Servings"
                showDock={false}
              />
            </div>
          </div>
        </div>

        {/* Scroll Cue */}
        <a
          href="#chapter-01"
          aria-label="Scroll to Chapter 01"
          className="hidden lg:flex absolute bottom-9 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1 text-on-surface-variant hover:text-bone transition-colors"
        >
          <span className="text-[11px] uppercase tracking-[0.22em]">Scroll</span>
          <ChevronDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* 6.2 MARQUEE TICKER */}
      <section
        aria-label="Brand standards ticker"
        className="bg-surface-container-low border-b border-outline-variant py-4 overflow-hidden"
      >
        <div className="marquee-track flex items-center gap-8 whitespace-nowrap">
          {[0, 1].map((dup) => (
            <React.Fragment key={dup}>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-bone">
                LAB TESTED
              </span>
              <span className="text-primary font-display text-2xl">•</span>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-on-surface-variant">
                NO PROPRIETARY BLENDS
              </span>
              <span className="text-primary font-display text-2xl">•</span>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-bone">
                BUILT FOR LIFTERS
              </span>
              <span className="text-primary font-display text-2xl">•</span>
              <span className="font-display text-2xl lg:text-3xl uppercase tracking-wider text-on-surface-variant">
                EVERY BATCH VERIFIED
              </span>
              <span className="text-primary font-display text-2xl">•</span>
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* 6.3 MANIFESTO (CHAPTER 01) */}
      <section
        id="chapter-01"
        className="bg-obsidian/42 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-5xl mx-auto flex flex-col gap-6">
          <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
            Chapter 01: The Manifesto
          </span>
          <p className="font-display text-4xl sm:text-5xl lg:text-7xl uppercase leading-[1.06] text-bone">
            {['Nobody', 'sees', 'the', '5 a.m.', 'alarm.', 'Nobody', 'sees', 'the', '400th', 'rep.'].map(
              (word, idx) => (
                <span key={idx} className="manifesto-word inline-block mr-3">
                  {word}
                </span>
              )
            )}
            <span className="manifesto-word inline-block font-editorial italic lowercase font-normal text-primary">
              We build the fuel for both.
            </span>
          </p>
        </div>
      </section>

      {/* 6.4 SIGNATURE PRODUCT SCENE (CHAPTER 02) */}
      <section
        id="signature-scene"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Live Interactive 3D Signature Showroom */}
          <div className="lg:col-span-6">
            <div className="relative rounded-lg bg-obsidian border border-outline-variant overflow-hidden h-[380px] sm:h-[460px] lg:h-[520px] shadow-2xl">
              <Ironveil3DShowroom
                mode="showroom"
                title="Whey Isolate 01"
                subtitle="Cold-Filtered Isolate"
                flavor={selectedFlavor}
                accentHex={selectedFlavorAccent}
                metricValue="25g"
                metricLabel="Whey Protein"
                lotCode="IV-2026-084"
                servings="30 Servings"
                showDock={true}
              />
            </div>
          </div>

          {/* Info & Flavor Switcher */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 02: Signature Formula
            </span>
            <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none">
              Whey Isolate{' '}
              <span className="font-editorial italic lowercase text-primary font-normal">
                01
              </span>
            </h2>
            <p className="text-base lg:text-lg text-on-surface-variant max-w-prose leading-relaxed">
              Cold-filtered grass-fed whey isolate engineered for rapid digestion and clean amino delivery. Every gram is printed on the front.
            </p>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                Select Flavor
              </span>
              <div className="flex flex-wrap gap-2">
                {['Obsidian Cocoa', 'Cold Brew Espresso', 'Vanilla Bean'].map((flavor) => (
                  <button
                    key={flavor}
                    type="button"
                    aria-pressed={selectedFlavor === flavor}
                    onClick={() => {
                      setSelectedFlavor(flavor);
                      playWhoosh();
                    }}
                    className={`px-4 py-2 rounded-md text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                      selectedFlavor === flavor
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container border border-outline-variant text-bone hover:border-bone'
                    }`}
                  >
                    {flavor}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 py-6 border-y border-outline-variant">
              <div>
                <span className="font-display text-3xl lg:text-5xl text-bone tabular-nums block leading-none">
                  25g
                </span>
                <span className="text-xs uppercase tracking-wider text-on-surface-variant mt-1 block">
                  Whey Protein
                </span>
              </div>
              <div>
                <span className="font-display text-3xl lg:text-5xl text-bone tabular-nums block leading-none">
                  5.5g
                </span>
                <span className="text-xs uppercase tracking-wider text-on-surface-variant mt-1 block">
                  Natural BCAAs
                </span>
              </div>
              <div>
                <span className="font-display text-3xl lg:text-5xl text-secondary tabular-nums block leading-none">
                  0
                </span>
                <span className="text-xs uppercase tracking-wider text-on-surface-variant mt-1 block">
                  Hidden Blends
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5">
              <MagneticWrap>
                <button
                  type="button"
                  onClick={() =>
                    addToCart({
                      key: `whey-isolate-01-${selectedFlavor.toLowerCase().replace(/\s+/g, '-')}`,
                      productId: 'whey-isolate-01',
                      name: 'Whey Isolate 01',
                      flavor: selectedFlavor,
                      price: 54.0,
                      image: '/images/product_whey_obsidian.jpg',
                    })
                  }
                  className="chrome-sheen inline-flex items-center gap-2.5 px-7 py-4 rounded bg-primary text-on-primary text-sm font-semibold uppercase tracking-wider transition-transform duration-150 hover:scale-[1.02] tabular-nums"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart — $54.00</span>
                </button>
              </MagneticWrap>
              <Link
                href="/products/whey-isolate-01"
                className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant hover:text-bone underline underline-offset-4 transition-colors"
              >
                Inspect Label
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6.5 SHOP GRID (CHAPTER 03) */}
      <section
        id="shop"
        className="reveal-chapter bg-obsidian/48 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Chapter 03: The Arsenal
              </span>
              <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none">
                Pick your fuel.
              </h2>
            </div>

            <div
              className="flex items-center gap-1.5 overflow-x-auto pb-1"
              role="group"
              aria-label="Filter products by category"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={activeCategory === cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-md text-xs font-medium uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    activeCategory === cat
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container border border-outline-variant text-bone hover:border-bone'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredProducts.map((p) => (
              <article
                key={p.id}
                onMouseMove={handleCardMove}
                onMouseLeave={handleCardLeave}
                className="card-specular group rounded-md bg-surface-container border border-outline-variant p-5 flex flex-col justify-between gap-5 hover:border-primary/60"
              >
                <div className="flex flex-col gap-4">
                  <Link
                    href={`/products/${p.slug}`}
                    className="relative aspect-[4/3] rounded overflow-hidden bg-surface-container-low block"
                  >
                    <ProductVisual
                      src={p.image}
                      visualVariant={p.visualVariant}
                      alt={p.name}
                      className="group-hover:scale-105 transition-transform duration-700"
                    />
                  </Link>

                  <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant">
                    <span className="uppercase tracking-wider">
                      {p.category} · {p.tag}
                    </span>
                    <span className="tabular-nums">
                      ★ {p.rating} ({p.reviews})
                    </span>
                  </div>

                  <Link href={`/products/${p.slug}`} className="group/title block">
                    <h3 className="text-xl font-semibold text-bone group-hover/title:text-primary transition-colors">
                      {p.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {p.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-outline-variant gap-3">
                  <span className="text-lg font-semibold text-bone tabular-nums">
                    {formatUSD(p.price)}
                  </span>
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/products/${p.slug}`}
                      className="text-xs font-medium uppercase tracking-wider text-on-surface-variant hover:text-bone transition-colors"
                    >
                      Details
                    </Link>
                    <button
                      type="button"
                      onClick={() => addProductById(p.id)}
                      className="px-4 py-2 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                    >
                      Quick Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6.6 INSIDE THE FORMULA (CHAPTER 04) */}
      <section
        id="formula"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 04: Transparent Dosing
            </span>
            <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none">
              Every gram on the label.
            </h2>
            <p className="text-base text-on-surface-variant max-w-prose leading-relaxed">
              Select any numbered hotspot on Pre-Workout Ignition to inspect the clinical dose, what research suggests it supports, and how it compares to peer-reviewed dosing ranges.
            </p>

            <div className="rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <h3 className="text-xl font-semibold text-bone">{activeHotspot.name}</h3>
                <span className="text-sm font-semibold text-secondary tabular-nums whitespace-nowrap">
                  {activeHotspot.dose}
                </span>
              </div>
              <p className="text-sm text-on-surface-variant leading-relaxed">
                {activeHotspot.summary}
              </p>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs text-on-surface-variant">
                  <span>
                    Typical Research Range:{' '}
                    <strong className="text-bone tabular-nums">{activeHotspot.range}</strong>
                  </span>
                  <span className="text-secondary">Full Clinical Dose</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-500"
                    style={{ width: `${activeHotspot.pct}%` }}
                  />
                </div>
              </div>
              <p className="text-xs text-on-surface-variant">{activeHotspot.source}</p>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-lg bg-surface-container border border-outline-variant overflow-hidden aspect-[4/3]">
            <ProductVisual
              src="/images/product_preworkout_tub.jpg"
              alt="Pre-Workout Ignition formula breakdown"
            />
            {FORMULA_HOTSPOTS.map((hs, idx) => {
              const isSelected = idx === activeHotspotIdx;
              return (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => {
                    setActiveHotspotIdx(idx);
                    playWhoosh();
                  }}
                  aria-label={`Inspect ${hs.name} ${hs.dose}`}
                  className={`absolute ${hs.positionClass} w-9 h-9 rounded-full text-xs font-semibold flex items-center justify-center shadow-xl transition-transform hover:scale-110 ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-high border border-bone text-bone'
                  }`}
                >
                  {isSelected && (
                    <span
                      className="absolute inset-0 rounded-full bg-primary hotspot-ring"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{hs.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6.7 LAB-TESTED TRUST: BATCH CHECK (CHAPTER 05) */}
      <section
        id="batch-check"
        className="reveal-chapter bg-obsidian/45 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-5">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 05: Lab Verification
            </span>
            <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none">
              Don&apos;t trust us. Check the batch.
            </h2>
            <p className="text-base text-on-surface-variant max-w-prose leading-relaxed">
              Enter the lot code stamped on the bottom of your tub to inspect sample third-party potency, heavy-metal, and microbial screening results.
            </p>

            <form
              onSubmit={handleBatchSubmit}
              className="flex flex-wrap sm:flex-nowrap items-center gap-3 pt-2"
            >
              <label htmlFor="home-batch-input" className="sr-only">
                Batch code
              </label>
              <input
                id="home-batch-input"
                type="text"
                value={batchInput}
                onChange={(e) => setBatchInput(e.target.value)}
                placeholder="Enter lot code (e.g. IV-2026-084)"
                className="flex-1 min-w-[200px] rounded bg-surface-container border border-outline-variant px-4 py-3.5 text-bone text-sm font-medium uppercase tracking-wider focus:border-primary focus:outline-none tabular-nums"
              />
              <button
                type="submit"
                className="px-6 py-3.5 rounded bg-primary text-on-primary text-sm font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
              >
                Verify Lot
              </button>
            </form>

            {batchError && (
              <p className="text-xs text-error">
                Lot not found in demonstration ledger. Try IV-2026-084, IV-2026-109, IV-2026-142, or IV-2026-177.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <span className="text-on-surface-variant">Sample lots:</span>
              {Object.keys(BATCH_RECORDS).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => runBatchLookup(code)}
                  className="text-primary underline underline-offset-4 hover:text-bone transition-colors tabular-nums"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              key={scanPulseKey}
              className={`hud-bracket holo-grid relative rounded-md bg-surface-container border border-outline-variant p-6 sm:p-8 overflow-hidden flex flex-col gap-6 ${
                scanPulseKey > 0 ? 'scanning glitch-flash' : ''
              }`}
            >
              <div
                className="scan-line absolute inset-x-0 top-0 h-1 bg-secondary shadow-lg pointer-events-none opacity-0"
                aria-hidden="true"
              />

              <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-on-surface-variant block">
                    Sample Certificate of Analysis (Demo Data)
                  </span>
                  <h3 className="text-xl font-semibold text-bone tabular-nums mt-1">
                    Lot #{activeBatch.lotCode} — {activeBatch.productName}
                  </h3>
                </div>
                <ShieldCheck className="w-7 h-7 text-secondary shrink-0" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                  <span className="text-xs text-on-surface-variant block">Potency Assay</span>
                  <span className="font-semibold text-secondary tabular-nums mt-1 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeBatch.potencySummary}
                  </span>
                </div>
                <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                  <span className="text-xs text-on-surface-variant block">Heavy Metals</span>
                  <span className="font-semibold text-secondary tabular-nums mt-1 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeBatch.heavyMetalsSummary}
                  </span>
                </div>
                <div className="p-3 rounded bg-surface-container-low border border-outline-variant">
                  <span className="text-xs text-on-surface-variant block">Microbials</span>
                  <span className="font-semibold text-secondary mt-1 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {activeBatch.microbialSummary}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-on-surface-variant max-w-sm">
                  Demonstration verification record shown until a live ISO/IEC 17025 lab API is connected.
                </p>
                <Link
                  href={`/batch?lot=${activeBatch.lotCode}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary hover:underline whitespace-nowrap"
                >
                  <span>Open Full Portal</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6.8 RESULTS (CHAPTER 06) */}
      <section
        id="results"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Chapter 06: Proof in the Iron
              </span>
              <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none mt-1">
                Real lifters. Unedited results.
              </h2>
            </div>
            <span className="text-xs uppercase tracking-wider text-on-surface-variant">
              Individual results vary.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div
              ref={baRef}
              className="lg:col-span-6 relative h-[340px] sm:h-[400px] rounded-lg overflow-hidden border border-outline-variant select-none touch-none"
            >
              <img
                src={ATHLETE_IMAGE}
                alt="12-week strength block training result"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover teal-orange-grade"
              />
              <img
                src={ATHLETE_IMAGE}
                alt="Week 1 baseline training frame"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 brightness-75 pointer-events-none"
                style={{
                  clipPath: `inset(0 ${100 - sliderPct}% 0 0)`,
                }}
              />
              <div
                role="slider"
                tabIndex={0}
                aria-label="Before and after comparison slider"
                aria-valuemin={5}
                aria-valuemax={95}
                aria-valuenow={Math.round(sliderPct)}
                onPointerDown={() => setIsDraggingBA(true)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowLeft') setSliderPct((p) => Math.max(5, p - 4));
                  if (e.key === 'ArrowRight') setSliderPct((p) => Math.min(95, p + 4));
                }}
                style={{ left: `${sliderPct}%` }}
                className="absolute top-0 bottom-0 -ml-0.5 w-1 bg-primary cursor-ew-resize flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-secondary"
              >
                <div className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-xl">
                  <GripVertical className="w-4 h-4" />
                </div>
              </div>
              <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-obsidian/85 text-xs uppercase text-bone">
                Week 01
              </span>
              <span className="absolute top-4 right-4 px-2.5 py-1 rounded bg-obsidian/90 border border-primary/40 text-xs uppercase text-primary">
                Week 12
              </span>
            </div>

            <div className="lg:col-span-6 flex flex-col gap-5">
              <article className="rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-bone">Marcus V. · Powerlifting</h3>
                  <span className="text-xs font-medium uppercase text-secondary tabular-nums">
                    +35 lb Squat
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  &ldquo;Consistent 5g Creatine + Whey Isolate 01 across a 12-week peaking block. Zero stomach heaviness before heavy singles.&rdquo;
                </p>
              </article>
              <article className="rounded-md bg-surface-container border border-outline-variant p-6 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-semibold text-bone">Elena R. · Track &amp; Sprints</h3>
                  <span className="text-xs font-medium uppercase text-secondary tabular-nums">
                    94% Session Completion
                  </span>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  &ldquo;Recovery Electrolytes kept cramping out of two-a-day track sessions in August heat.&rdquo;
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>

      {/* 6.9 ATHLETE ROSTER (CHAPTER 07) */}
      <section
        id="athletes"
        className="reveal-chapter bg-obsidian/48 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 07: The Roster
            </span>
            <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none mt-1">
              Built with the athletes who test it.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Athlete 1: Editorial Photo */}
            <article className="group rounded-md bg-surface-container border border-outline-variant overflow-hidden flex flex-col">
              <div className="relative h-72 overflow-hidden bg-obsidian">
                <img
                  src={ATHLETE_IMAGE}
                  alt="Marcus Vance powerlifter"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider text-primary">
                  Powerlifting · 105kg
                </span>
                <h3 className="text-xl font-semibold text-bone">Marcus Vance</h3>
                <p className="text-sm text-on-surface-variant tabular-nums">
                  715 lb Deadlift · 4x National Qualifier
                </p>
                <button
                  type="button"
                  onClick={() => addProductById('creatine-mono-02')}
                  className="mt-2 self-start inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-bone hover:text-primary transition-colors"
                >
                  <span>Shop their stack</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Athlete 2: Typographic Editorial Card */}
            <article className="group rounded-md bg-surface-container border border-outline-variant overflow-hidden flex flex-col">
              <div className="relative h-72 bg-gradient-to-br from-[#161918] via-[#0e0f10] to-[#0a0a0b] p-6 flex flex-col justify-between overflow-hidden">
                <span className="text-xs uppercase tracking-[0.2em] text-secondary tabular-nums">
                  Track Record · 02
                </span>
                <div>
                  <div className="font-display text-7xl text-bone leading-none tabular-nums">
                    11.18<span className="text-3xl text-secondary">s</span>
                  </div>
                  <div className="text-xs uppercase tracking-widest text-on-surface-variant mt-2">
                    100m Personal Best
                  </div>
                </div>
                <div className="h-[1px] w-full bg-gradient-to-r from-secondary/60 via-secondary/20 to-transparent" />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider text-primary">
                  100m / 200m Sprint
                </span>
                <h3 className="text-xl font-semibold text-bone">Elena Rostova</h3>
                <p className="text-sm text-on-surface-variant tabular-nums">
                  11.18s 100m PB · Recovery Focus
                </p>
                <button
                  type="button"
                  onClick={() => addProductById('recovery-electrolytes-04')}
                  className="mt-2 self-start inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-bone hover:text-primary transition-colors"
                >
                  <span>Shop their stack</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            {/* Athlete 3: Typographic Editorial Card */}
            <article className="group rounded-md bg-surface-container border border-outline-variant overflow-hidden flex flex-col">
              <div className="relative h-72 bg-gradient-to-br from-[#1b1411] via-[#100e0e] to-[#0a0a0b] p-6 flex flex-col justify-between overflow-hidden">
                <span className="text-xs uppercase tracking-[0.2em] text-primary tabular-nums">
                  Platform Record · 03
                </span>
                <div>
                  <div className="font-display text-7xl text-bone leading-none tabular-nums">
                    185<span className="text-3xl text-primary">kg</span>
                  </div>
                  <div className="text-xs uppercase tracking-widest text-on-surface-variant mt-2">
                    Competition Clean &amp; Jerk
                  </div>
                </div>
                <div className="h-[1px] w-full bg-gradient-to-r from-primary/60 via-primary/20 to-transparent" />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <span className="text-xs uppercase tracking-wider text-primary">
                  Olympic Weightlifting
                </span>
                <h3 className="text-xl font-semibold text-bone">Devon Brooks</h3>
                <p className="text-sm text-on-surface-variant tabular-nums">
                  185 kg Clean &amp; Jerk · Ignition Stack
                </p>
                <button
                  type="button"
                  onClick={() => addProductById('pre-ignition-03')}
                  className="mt-2 self-start inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-bone hover:text-primary transition-colors"
                >
                  <span>Shop their stack</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 6.10 BUILD YOUR STACK QUIZ (CHAPTER 08) */}
      <section
        id="quiz"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-3xl mx-auto rounded-lg bg-surface-container border border-outline-variant p-6 sm:p-10 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 08: Custom Protocol
            </span>
            <h2 className="font-display text-4xl sm:text-5xl uppercase text-bone leading-none">
              Find your stack in 60 seconds.
            </h2>
          </div>

          <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${Math.min(100, ((quizStep + 1) / 4) * 100)}%` }}
            />
          </div>

          {quizStep < QUIZ_STEPS.length ? (
            <div className="flex flex-col gap-4">
              <p className="text-lg font-semibold text-bone">
                {QUIZ_STEPS[quizStep].question}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUIZ_STEPS[quizStep].options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizChoice(opt)}
                    className="p-4 rounded border border-outline-variant bg-surface-container-low hover:border-primary text-left text-sm text-bone transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 pt-2 border-t border-outline-variant">
              <p className="text-lg font-semibold text-secondary">
                Recommended Foundation Stack ({quizGoal})
              </p>
              <p className="text-sm text-on-surface-variant">
                Whey Isolate 01 + Creatine Monohydrate + Recovery Electrolytes
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={addRecommendedBundle}
                  className="px-6 py-3.5 rounded bg-primary text-on-primary text-sm font-semibold uppercase tracking-wider tabular-nums"
                >
                  Add All to Cart — $122.00
                </button>
                <button
                  type="button"
                  onClick={() => setQuizStep(0)}
                  className="text-xs font-medium uppercase tracking-wider text-on-surface-variant underline hover:text-bone"
                >
                  Retake Quiz
                </button>
              </div>
            </div>
          )}

          <p className="text-xs text-on-surface-variant">
            Product suggestion only, not medical advice.
          </p>
        </div>
      </section>

      {/* 6.11 PRICING AND SUBSCRIPTION (CHAPTER 09) */}
      <section
        id="pricing"
        className="reveal-chapter bg-obsidian/48 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Chapter 09: Routine
              </span>
              <h2 className="font-display text-5xl lg:text-7xl uppercase text-bone leading-none mt-1">
                Show up every day. Save on the routine.
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-md bg-surface-container border border-outline-variant self-start">
              <button
                type="button"
                onClick={() => setIsSubMode(false)}
                className={`px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  !isSubMode
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-bone'
                }`}
              >
                One-Time
              </button>
              <button
                type="button"
                onClick={() => setIsSubMode(true)}
                className={`px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  isSubMode
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-bone'
                }`}
              >
                Subscribe &amp; Save 15%
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {/* Starter */}
            <div className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col justify-between gap-8">
              <div className="flex flex-col gap-4">
                <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                  Starter
                </span>
                <div className="font-display text-6xl text-bone tabular-nums leading-none">
                  {isSubMode ? '$66' : '$78'}
                </div>
                <ul className="flex flex-col gap-2.5 text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Whey Isolate 01 (30 servings)
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Creatine Monohydrate (60 servings)
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => addProductById('whey-isolate-01')}
                className="w-full py-3.5 rounded border border-outline-variant text-bone text-sm font-semibold uppercase tracking-wider hover:border-bone transition-colors"
              >
                Select Starter
              </button>
            </div>

            {/* Pro Stack */}
            <div className="rounded-md bg-surface-container border-2 border-primary p-8 flex flex-col justify-between gap-8">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-wider text-primary">
                    Pro Stack · Most Popular
                  </span>
                </div>
                <div className="font-display text-6xl text-bone tabular-nums leading-none">
                  {isSubMode ? '$105' : '$124'}
                </div>
                <ul className="flex flex-col gap-2.5 text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Whey Isolate 01 + Creatine
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Pre-Workout Ignition
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Free Priority Shipping
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={addRecommendedBundle}
                className="w-full py-3.5 rounded bg-primary text-on-primary text-sm font-semibold uppercase tracking-wider hover:opacity-95 transition-opacity"
              >
                Select Pro Stack
              </button>
            </div>

            {/* Elite */}
            <div className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col justify-between gap-8">
              <div className="flex flex-col gap-4">
                <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                  Elite
                </span>
                <div className="font-display text-6xl text-bone tabular-nums leading-none">
                  {isSubMode ? '$146' : '$172'}
                </div>
                <ul className="flex flex-col gap-2.5 text-sm text-on-surface-variant">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Full 5-Product Daily System
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Recovery Electrolytes + Multi
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-secondary shrink-0" />
                    Batch COA Priority Alerts
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={addRecommendedBundle}
                className="w-full py-3.5 rounded border border-outline-variant text-bone text-sm font-semibold uppercase tracking-wider hover:border-bone transition-colors"
              >
                Select Elite
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6.12 US VS. THE REST (CHAPTER 10) */}
      <section
        id="comparison"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-5xl mx-auto flex flex-col gap-8">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 10: The Standard
            </span>
            <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
              Open-label accountability.
            </h2>
          </div>

          <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  <th className="p-4">Standard</th>
                  <th className="p-4 bg-primary/15 text-primary border-x border-primary/40">
                    IRONVEIL
                  </th>
                  <th className="p-4">Industry Average</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-outline-variant">
                <tr>
                  <td className="p-4 text-bone">Label Transparency</td>
                  <td className="p-4 bg-primary/10 text-bone border-x border-primary/40 font-semibold">
                    100% Exact Milligram Disclosure
                  </td>
                  <td className="p-4 text-on-surface-variant">Proprietary Blends</td>
                </tr>
                <tr>
                  <td className="p-4 text-bone">Third-Party Testing</td>
                  <td className="p-4 bg-primary/10 text-bone border-x border-primary/40 font-semibold">
                    Public Lot-by-Lot COA
                  </td>
                  <td className="p-4 text-on-surface-variant">Occasional Internal Checks</td>
                </tr>
                <tr>
                  <td className="p-4 text-bone">Active Dosing</td>
                  <td className="p-4 bg-primary/10 text-bone border-x border-primary/40 font-semibold">
                    Research-Range Dosages
                  </td>
                  <td className="p-4 text-on-surface-variant">Under-dosed Fillers</td>
                </tr>
                <tr>
                  <td className="p-4 text-bone">Price Per Serving</td>
                  <td className="p-4 bg-primary/10 text-bone border-x border-primary/40 font-semibold tabular-nums">
                    $1.53 – $1.80
                  </td>
                  <td className="p-4 text-on-surface-variant tabular-nums">$2.10 – $2.85</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6.13 TESTIMONIALS */}
      <section
        id="testimonials"
        className="reveal-chapter bg-obsidian/42 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-4xl mx-auto text-center flex flex-col items-center gap-6">
          <span className="text-xs font-medium uppercase tracking-[0.22em] text-secondary">
            Verified Buyer Reviews
          </span>
          <blockquote className="font-editorial italic text-3xl sm:text-5xl text-bone text-balance leading-tight">
            &ldquo;{activeTestimonial.quote}&rdquo;
          </blockquote>
          <p className="text-sm text-on-surface-variant">
            <strong className="text-bone uppercase tracking-wider mr-2">
              {activeTestimonial.author}
            </strong>
            · {activeTestimonial.role}
          </p>
          <div className="flex items-center gap-2 pt-2">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.author}
                type="button"
                aria-label={`Read testimonial from ${t.author}`}
                onClick={() => setTestimonialIdx(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === testimonialIdx ? 'w-8 bg-primary' : 'w-3 bg-outline-variant hover:bg-outline'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6.14 FAQ */}
      <section
        id="faq"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-4xl mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Support
              </span>
              <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
                Questions, answered directly.
              </h2>
            </div>
            <input
              type="search"
              value={faqQuery}
              onChange={(e) => setFaqQuery(e.target.value)}
              placeholder="Search questions..."
              aria-label="Search FAQ"
              className="rounded bg-surface-container border border-outline-variant px-4 py-2.5 text-sm text-bone focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col divide-y divide-outline-variant border-y border-outline-variant">
            {filteredFaqs.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-lg font-semibold text-bone">
                  <span>{item.q}</span>
                  <Plus className="w-5 h-5 text-primary transition-transform group-open:rotate-45 shrink-0" />
                </summary>
                <p className="pt-3 text-sm text-on-surface-variant leading-relaxed max-w-2xl">
                  {item.a}
                </p>
              </details>
            ))}
            {filteredFaqs.length === 0 && (
              <p className="py-6 text-sm text-on-surface-variant">
                No matching questions found.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 6.15 JOURNAL (CHAPTER 11) */}
      <section
        id="journal"
        className="reveal-chapter bg-obsidian/48 py-20 lg:py-28 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto flex flex-col gap-10">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
              Chapter 11: The Journal
            </span>
            <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
              Field notes from the lab &amp; platform.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {JOURNAL_ARTICLES.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => setActiveArticle(article)}
                className="group text-left rounded-md bg-surface-container border border-outline-variant overflow-hidden flex flex-col hover:border-primary transition-colors"
              >
                <div className="h-48 w-full overflow-hidden bg-obsidian">
                  <img
                    src={article.image}
                    alt={article.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 teal-orange-grade"
                  />
                </div>
                <div className="p-6 flex flex-col gap-2">
                  <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                    {article.category} · {article.readTime}
                  </span>
                  <h3 className="text-lg font-semibold text-bone group-hover:text-primary transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6.16 JOIN THE INNER CIRCLE */}
      <section
        id="inner-circle"
        className="reveal-chapter bg-surface-container-low/58 py-20 lg:py-28 px-4 lg:px-8"
      >
        <div className="max-w-xl mx-auto" style={{ perspective: '1000px' }}>
          <div
            className={`flip-card-inner relative rounded-lg border border-outline-variant bg-surface-container min-h-[260px] ${
              circleFlipped ? 'is-flipped' : ''
            }`}
          >
            {/* Front */}
            <div className="flip-face p-8 sm:p-10 flex flex-col gap-4 text-center">
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                First Order Offer
              </span>
              <h2 className="font-display text-4xl sm:text-5xl uppercase text-bone leading-none">
                Join the Inner Circle.
              </h2>
              <p className="text-sm text-on-surface-variant">
                Early access to small-batch flavor drops and 15% off your first stack.
              </p>
              <form
                onSubmit={handleCircleSubmit}
                className="flex flex-col sm:flex-row gap-2.5 pt-2"
              >
                <input
                  type="email"
                  required
                  value={circleEmail}
                  onChange={(e) => setCircleEmail(e.target.value)}
                  placeholder="you@domain.com"
                  aria-label="Email address"
                  className="flex-1 rounded bg-surface-container-low border border-outline-variant px-4 py-3 text-sm text-bone focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-6 py-3 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0"
                >
                  Unlock 15% Off
                </button>
              </form>
            </div>

            {/* Back */}
            <div className="flip-face flip-back absolute inset-0 p-8 sm:p-10 flex flex-col items-center justify-center gap-3 text-center">
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-secondary">
                Welcome to IRONVEIL
              </span>
              <p className="font-display text-6xl uppercase text-bone tracking-wider leading-none">
                IRON15
              </p>
              <p className="text-sm text-on-surface-variant">
                Use code IRON15 in your cart drawer for 15% off your first stack.
              </p>
              <button
                type="button"
                onClick={handleCopyCode}
                className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded border border-outline-variant text-xs font-medium uppercase tracking-wider text-bone hover:border-secondary"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedCode ? 'Copied IRON15' : 'Copy Code'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Journal Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          className="fixed inset-0 z-50 bg-obsidian/92 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
          onClick={() => setActiveArticle(null)}
        >
          <article
            className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-lg bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-primary">
                  {activeArticle.category} · {activeArticle.readTime}
                </span>
                <h3 className="font-display text-3xl sm:text-4xl uppercase text-bone mt-1">
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close article"
                className="w-9 h-9 rounded border border-outline-variant flex items-center justify-center text-bone shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="h-56 rounded overflow-hidden bg-obsidian">
              <img
                src={activeArticle.image}
                alt={activeArticle.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover teal-orange-grade"
              />
            </div>
            <div className="flex flex-col gap-4 text-sm sm:text-base text-on-surface-variant leading-relaxed">
              {activeArticle.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
