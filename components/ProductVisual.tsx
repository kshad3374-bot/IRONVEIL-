'use client';

import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface ProductVisualProps {
  src?: string;
  visualVariant?: 'multivitamin' | 'mass-gainer';
  alt: string;
  className?: string;
  priority?: boolean;
}

export function ProductVisual({
  src,
  visualVariant,
  alt,
  className = '',
}: ProductVisualProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover teal-orange-grade ${className}`}
      />
    );
  }

  if (visualVariant === 'multivitamin') {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#18181b] via-[#0e0e11] to-[#121214] overflow-hidden select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-25"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(212,255,58,0.18), transparent 62%)',
          }}
        />
        {/* Studio matte glass bottle illustration */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-16 h-5 rounded-t-sm bg-gradient-to-r from-[#26262b] via-[#4a4f58] to-[#222226] border border-[#525660]/50 shadow-lg" />
          <div className="w-12 h-2 bg-[#0f0f12] border-x border-[#2c2c32]" />
          <div className="w-28 h-40 rounded-lg bg-gradient-to-b from-[#232328] via-[#131316] to-[#0a0a0b] border border-[#3a3a42] shadow-2xl flex flex-col items-center justify-between py-5 px-3">
            <span className="font-display text-xs tracking-[0.22em] text-bone/90">
              IRONVEIL
            </span>
            <div className="w-full flex flex-col items-center gap-1 border-y border-lime/30 py-3">
              <span className="font-display text-lg tracking-wider text-bone leading-none">
                DAILY
              </span>
              <span className="font-editorial italic text-base text-lime leading-none">
                complex
              </span>
              <span className="text-[9px] tracking-[0.18em] text-on-surface-variant uppercase mt-1 tabular-nums">
                60 Caps · 30 Srv
              </span>
            </div>
            <span className="text-[9px] tracking-[0.2em] text-lime uppercase">
              D3 · K2 · ZINC
            </span>
          </div>
          <div className="w-36 h-3 mt-1 rounded-full bg-black/70 blur-sm" />
        </div>
      </div>
    );
  }

  if (visualVariant === 'mass-gainer') {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#1b1615] via-[#0e0e11] to-[#121214] overflow-hidden select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(255,90,31,0.22), transparent 62%)',
          }}
        />
        {/* Studio matte pouch illustration */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-36 h-5 rounded-t bg-gradient-to-r from-[#202024] via-[#34343b] to-[#1b1b1f] border-x border-t border-[#42424a] flex items-center justify-center">
            <div className="w-28 h-[1px] bg-ember/60" />
          </div>
          <div className="w-40 h-44 rounded-b-xl bg-gradient-to-br from-[#232327] via-[#131316] to-[#0a0a0b] border border-[#32323a] shadow-2xl flex flex-col items-center justify-between py-5 px-4">
            <span className="font-display text-xs tracking-[0.24em] text-bone/90">
              IRONVEIL
            </span>
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-ember to-transparent" />
            <div className="text-center">
              <div className="font-display text-2xl text-bone leading-none tracking-wide">
                CLEAN MASS
              </div>
              <div className="font-editorial italic text-base text-ember leading-tight mt-0.5">
                oat &amp; whey
              </div>
            </div>
            <div className="w-full flex items-center justify-between pt-2 border-t border-outline-variant text-[9px] tracking-[0.14em] text-on-surface-variant uppercase tabular-nums">
              <span>720 Kcal</span>
              <span className="text-bone">50g Pro</span>
              <span>6.1 lb</span>
            </div>
          </div>
          <div className="w-44 h-3 mt-1 rounded-full bg-black/75 blur-sm" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-surface-container text-on-surface-variant p-4 text-center ${className}`}
    >
      <Package className="w-8 h-8 text-primary/80" />
      <span className="text-xs uppercase tracking-wider">{alt}</span>
    </div>
  );
}
