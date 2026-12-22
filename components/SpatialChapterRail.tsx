'use client';

import React, { useEffect, useState } from 'react';

const CHAPTERS = [
  { id: 'hero', code: '00', label: 'Portal' },
  { id: 'chapter-01', code: '01', label: 'Manifesto' },
  { id: 'signature-scene', code: '02', label: 'Signature' },
  { id: 'shop', code: '03', label: 'Arsenal' },
  { id: 'formula', code: '04', label: 'Dosing' },
  { id: 'batch-check', code: '05', label: 'Lab Check' },
  { id: 'results', code: '06', label: 'Results' },
  { id: 'athletes', code: '07', label: 'Roster' },
  { id: 'quiz', code: '08', label: 'Protocol' },
  { id: 'pricing', code: '09', label: 'Routine' },
];

/**
 * Ultra-minimal spatial navigation depth rail (right edge, xl+ desktop only).
 * Static indicator design (zero pulsating dots), live scroll depth readout.
 */
export function SpatialChapterRail() {
  const [activeId, setActiveId] = useState('hero');
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.round((window.scrollY / maxScroll) * 100));

      const threshold = window.innerHeight * 0.36;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          current = ch.id;
        }
      }
      setActiveId(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <aside
      aria-label="Spatial chapter navigation"
      className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-2 pointer-events-auto"
    >
      <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-secondary tabular-nums mb-1 pr-1">
        Z-{String(scrollPct).padStart(3, '0')}
      </div>

      <div className="flex flex-col items-end gap-1.5 relative pr-3">
        {/* Track Line */}
        <div
          className="absolute right-0 top-1 bottom-1 w-px bg-outline-variant"
          aria-hidden="true"
        >
          <div
            className="w-full bg-primary transition-all duration-200"
            style={{ height: `${scrollPct}%` }}
          />
        </div>

        {CHAPTERS.map((ch) => {
          const isActive = ch.id === activeId;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              className={`group flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] transition-colors ${
                isActive ? 'text-bone font-semibold' : 'text-on-surface-variant/65 hover:text-bone'
              }`}
            >
              <span
                className={`transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.label}
              </span>
              <span className={`tabular-nums ${isActive ? 'text-primary' : ''}`}>
                {ch.code}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full transition-colors ${
                  isActive ? 'bg-primary' : 'bg-outline-variant group-hover:bg-bone'
                }`}
                aria-hidden="true"
              />
            </a>
          );
        })}
      </div>
    </aside>
  );
}
