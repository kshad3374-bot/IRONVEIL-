'use client';

import React, { useEffect, useState } from 'react';

const INTRO_KEY = 'ironveil-intro-seen-v2';

/**
 * One-time theatrical metallic curtain reveal per browser session.
 * Skippable on click/key and bypassed entirely under prefers-reduced-motion.
 */
export function BrandIntroCurtain() {
  const [phase, setPhase] = useState<'idle' | 'playing' | 'exiting' | 'done'>('idle');

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(INTRO_KEY) === '1';
    } catch {
      seen = true;
    }

    if (reduced || seen) {
      return;
    }

    const startTimer = window.setTimeout(() => {
      setPhase('playing');
      try {
        window.sessionStorage.setItem(INTRO_KEY, '1');
      } catch {
        // ignore storage restrictions
      }
    }, 0);

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 780);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
    }, 1260);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  if (phase === 'idle' || phase === 'done') return null;

  return (
    <div
      onClick={() => setPhase('done')}
      role="presentation"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-obsidian cursor-pointer select-none transition-all duration-500 ease-[cubic-bezier(0.76,0,0.24,1)] ${
        phase === 'exiting'
          ? 'opacity-0 scale-105 pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Subtle volumetric light beam */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 46% 52% at 50% 50%, rgba(255,90,31,0.16) 0%, rgba(10,10,11,0) 72%)',
        }}
        aria-hidden="true"
      />

      {/* Horizontal metallic laser rule */}
      <div
        className="w-64 sm:w-96 h-px bg-gradient-to-r from-transparent via-primary to-transparent mb-5 intro-line-reveal"
        aria-hidden="true"
      />

      <div className="overflow-hidden px-4">
        <div className="font-display text-5xl sm:text-8xl tracking-[0.14em] text-bone leading-none intro-wordmark-reveal">
          IRON<span className="text-primary">VEIL</span>
        </div>
      </div>

      <div className="overflow-hidden mt-3">
        <p className="text-[11px] uppercase tracking-[0.34em] text-on-surface-variant intro-sub-reveal">
          Forged for the heavy sets
        </p>
      </div>

      {/* Bottom metallic rule */}
      <div
        className="w-64 sm:w-96 h-px bg-gradient-to-r from-transparent via-bone/40 to-transparent mt-5 intro-line-reveal"
        aria-hidden="true"
      />
    </div>
  );
}
