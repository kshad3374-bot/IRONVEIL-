'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  FileWarning,
  Printer,
  ShieldCheck,
  X,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { BATCH_RECORDS } from '@/lib/catalog';
import { useStore } from '@/components/StoreProvider';
import { ProductVisual } from '@/components/ProductVisual';

const LabHoloscan3D = dynamic(
  () => import('@/components/LabHoloscan3D').then((m) => m.LabHoloscan3D),
  { ssr: false }
);

const LOT_CODES = Object.keys(BATCH_RECORDS);
const UNAVAILABLE_DEMO_CODES = ['IV-2026-999', 'ARCHIVED', 'UNAVAILABLE'];

const SCAN_STAGES = [
  '01 Identity Check',
  '02 Potency Assay',
  '03 Heavy Metals ICP-MS',
  '04 Microbial Screen',
];

export function BatchPortalView() {
  const searchParams = useSearchParams();
  const { playWhoosh } = useStore();
  const initialLot = searchParams.get('lot')?.toUpperCase();

  const [inputCode, setInputCode] = useState(
    initialLot && BATCH_RECORDS[initialLot] ? initialLot : 'IV-2026-084'
  );
  const [activeLot, setActiveLot] = useState(
    initialLot && BATCH_RECORDS[initialLot] ? initialLot : 'IV-2026-084'
  );
  const [error, setError] = useState(false);
  const [lookupStatus, setLookupStatus] = useState<'verified' | 'invalid' | 'unavailable'>(
    'verified'
  );
  const [isScanning, setIsScanning] = useState(false);
  const [scanStage, setScanStage] = useState(4);
  const [scanKey, setScanKey] = useState(0);
  const [coaModalOpen, setCoaModalOpen] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const clearScanTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const loadBatch = (code: string, scrollUp = false) => {
    const clean = code.trim().toUpperCase();
    setInputCode(clean);
    clearScanTimers();

    if (scrollUp) {
      document.getElementById('coa-inspector')?.scrollIntoView({ behavior: 'smooth' });
    }

    if (!clean) {
      setError(true);
      setLookupStatus('invalid');
      return;
    }

    setError(false);
    setIsScanning(true);
    setScanStage(0);
    setScanKey((k) => k + 1);
    playWhoosh();

    const isUnavailable = UNAVAILABLE_DEMO_CODES.includes(clean);
    const isValid = Boolean(BATCH_RECORDS[clean]);

    // Step through 4 animated diagnostic verification stages
    [1, 2, 3, 4].forEach((stage, idx) => {
      const id = window.setTimeout(() => {
        setScanStage(stage);
        if (stage === 4) {
          setIsScanning(false);
          if (isValid) {
            setActiveLot(clean);
            setLookupStatus('verified');
            setError(false);
          } else if (isUnavailable) {
            setLookupStatus('unavailable');
            setError(false);
          } else {
            setLookupStatus('invalid');
            setError(true);
          }
        }
      }, 280 * (idx + 1));
      timersRef.current.push(id);
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadBatch(inputCode);
  };

  const data = BATCH_RECORDS[activeLot] || BATCH_RECORDS['IV-2026-084'];
  const progressPct = isScanning ? Math.min(100, (scanStage / SCAN_STAGES.length) * 100) : 100;

  return (
    <div>
      {/* Portal Header & Lookup */}
      <section className="bg-obsidian/48 py-16 lg:py-24 px-4 lg:px-8 border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-secondary">
              ISO/IEC 17025 Third-Party Verification · Demonstration Data
            </p>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl uppercase text-bone leading-none text-balance">
              Don&apos;t trust us. Check the{' '}
              <span className="font-editorial italic lowercase text-primary font-normal">
                batch.
              </span>
            </h1>
            <p className="text-base lg:text-lg text-on-surface-variant max-w-2xl leading-relaxed">
              Every IRONVEIL production lot is modeled for independent label potency, heavy-metal, and microbial screening before release. Enter a sample lot code below to inspect the report.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3">
            <form onSubmit={handleSubmit} className="flex flex-wrap sm:flex-nowrap gap-2.5">
              <label htmlFor="portal-batch-input" className="sr-only">
                Enter batch lot code
              </label>
              <input
                id="portal-batch-input"
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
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

            {error && !isScanning && (
              <p className="text-xs text-error">
                Lot code not found in demonstration ledger. Try {LOT_CODES.join(', ')}, or test unavailable state with IV-2026-999.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="text-on-surface-variant">Sample lots:</span>
              {LOT_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => loadBatch(code)}
                  className={`underline underline-offset-4 tabular-nums transition-colors ${
                    code === activeLot && lookupStatus === 'verified'
                      ? 'text-secondary font-semibold'
                      : 'text-primary hover:text-bone'
                  }`}
                >
                  {code}
                </button>
              ))}
              <button
                type="button"
                onClick={() => loadBatch('IV-2026-999')}
                className={`underline underline-offset-4 tabular-nums transition-colors ${
                  lookupStatus === 'unavailable'
                    ? 'text-bone font-semibold'
                    : 'text-on-surface-variant hover:text-bone'
                }`}
              >
                IV-2026-999 (Demo Unavailable)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Active COA Inspector */}
      <section
        id="coa-inspector"
        className="bg-surface-container-low/58 py-16 lg:py-24 px-4 lg:px-8 border-b border-outline-variant"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: 3D Containment Scanner + Product Metadata */}
          <div className="lg:col-span-4 rounded-md bg-surface-container/92 border border-outline-variant p-6 sm:p-8 flex flex-col gap-5">
            <LabHoloscan3D
              status={lookupStatus}
              isScanning={isScanning}
              lotCode={lookupStatus === 'verified' ? data.lotCode : inputCode || 'UNKNOWN'}
            />

            <div className="relative rounded overflow-hidden bg-obsidian aspect-[16/9]">
              <ProductVisual
                src={data.image}
                visualVariant={data.visualVariant}
                alt={`${data.productName} batch container`}
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-obsidian/90 border border-outline-variant text-[11px] uppercase tracking-wider text-secondary">
                Sample Pass
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-xs uppercase tracking-wider text-primary tabular-nums">
                {data.category}
              </span>
              <h2 className="font-display text-3xl uppercase text-bone">
                {data.productName}
              </h2>
              <p className="text-sm text-on-surface-variant">{data.flavor}</p>
            </div>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-outline-variant text-xs">
              <div>
                <dt className="text-on-surface-variant uppercase">Manufacture Date</dt>
                <dd className="text-bone tabular-nums mt-1 font-medium">{data.mfgDate}</dd>
              </div>
              <div>
                <dt className="text-on-surface-variant uppercase">Expiration Date</dt>
                <dd className="text-bone tabular-nums mt-1 font-medium">{data.expDate}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-on-surface-variant uppercase">
                  Accredited Lab (Sample Reference)
                </dt>
                <dd className="text-bone mt-1 font-medium">{data.labName}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setCoaModalOpen(true)}
              className="w-full py-3.5 rounded border border-outline-variant text-bone text-xs font-semibold uppercase tracking-wider hover:border-primary hover:text-primary transition-colors inline-flex items-center justify-center gap-2"
            >
              <FileText className="w-4 h-4" />
              <span>Inspect Full COA Sheet</span>
            </button>
          </div>

          {/* Right: Assay Table / Futuristic Stepped Verification Console */}
          <div
            key={scanKey}
            className={`lg:col-span-8 hud-bracket holo-grid relative rounded-md bg-surface-container border border-outline-variant p-6 sm:p-8 overflow-hidden flex flex-col gap-6 ${
              scanKey > 0 ? 'glitch-flash' : ''
            }`}
          >
            {isScanning && (
              <div
                className="scan-loop-bar absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-secondary to-transparent pointer-events-none z-10"
                aria-hidden="true"
              />
            )}

            {/* Stepped Diagnostic Verification Bar */}
            <div className="flex flex-col gap-2.5 pb-5 border-b border-outline-variant">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em]">
                <span className="text-on-surface-variant">
                  {isScanning ? 'Running Diagnostic Scan Sequence...' : 'Scan Pipeline Complete'}
                </span>
                <span className="text-secondary tabular-nums font-semibold">
                  {Math.round(progressPct)}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    lookupStatus === 'invalid' && !isScanning
                      ? 'bg-error'
                      : lookupStatus === 'unavailable' && !isScanning
                        ? 'bg-steel'
                        : 'bg-secondary'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {SCAN_STAGES.map((stageLabel, idx) => {
                  const done = scanStage > idx || (!isScanning && lookupStatus === 'verified');
                  const active = isScanning && scanStage === idx;
                  return (
                    <div
                      key={stageLabel}
                      className={`text-[10px] uppercase tracking-wider px-2 py-1.5 rounded border transition-colors ${
                        active
                          ? 'border-secondary text-secondary bg-secondary/10'
                          : done
                            ? 'border-outline-variant text-bone bg-surface-container-low'
                            : 'border-outline-variant/60 text-on-surface-variant/60'
                      }`}
                    >
                      {stageLabel}
                    </div>
                  );
                })}
              </div>
            </div>

            {!isScanning && lookupStatus === 'unavailable' ? (
              <div className="py-10 flex flex-col items-center text-center gap-4">
                <FileWarning className="w-12 h-12 text-outline" />
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-[0.2em] text-on-surface-variant">
                    Demonstration Status · Record Unavailable
                  </span>
                  <h3 className="font-display text-3xl uppercase text-bone">
                    Lot #{inputCode} — Documentation Pending
                  </h3>
                  <p className="text-sm text-on-surface-variant max-w-md mx-auto leading-relaxed">
                    This demonstration lot represents an archived or awaiting-release certificate. No analytical results are available until lab documentation is published.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => loadBatch('IV-2026-084')}
                  className="px-5 py-2.5 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
                >
                  Load Verified Sample IV-2026-084
                </button>
              </div>
            ) : !isScanning && lookupStatus === 'invalid' ? (
              <div className="py-10 flex flex-col items-center text-center gap-4">
                <AlertTriangle className="w-12 h-12 text-error" />
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs uppercase tracking-[0.2em] text-error">
                    Verification Status · Invalid / Not Found
                  </span>
                  <h3 className="font-display text-3xl uppercase text-bone">
                    Lot #{inputCode || 'EMPTY'} Not Recognized
                  </h3>
                  <p className="text-sm text-on-surface-variant max-w-md mx-auto leading-relaxed">
                    Confirm the stamped code matches the format <strong className="text-bone">IV-2026-XXX</strong>. This preview uses demonstration data only.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  {LOT_CODES.slice(0, 2).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => loadBatch(code)}
                      className="px-4 py-2 rounded border border-outline-variant text-xs font-semibold uppercase tracking-wider text-bone hover:border-primary"
                    >
                      Try {code}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant pb-5">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                      Certificate of Analysis Summary · Demonstration Record
                    </span>
                    <h3 className="text-2xl font-semibold text-bone tabular-nums mt-1">
                      Report #COA-{data.lotCode}
                    </h3>
                  </div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-secondary">
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isScanning ? 'Scanning assay...' : 'Demo Checks Pass'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-center gap-2 text-secondary font-medium uppercase">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Potency: Pass</span>
                  </div>
                  <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-center gap-2 text-secondary font-medium uppercase">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Heavy Metals: Pass</span>
                  </div>
                  <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex items-center gap-2 text-secondary font-medium uppercase">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Microbes: Pass</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                        <th className="py-3 pr-4">Test Parameter</th>
                        <th className="py-3 pr-4">Method</th>
                        <th className="py-3 pr-4">Specification</th>
                        <th className="py-3 pr-4">Measured Result</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y divide-outline-variant">
                      {data.assays.map((row) => (
                        <tr key={row.parameter}>
                          <td className="py-3.5 pr-4 text-bone">{row.parameter}</td>
                          <td className="py-3.5 pr-4 text-on-surface-variant text-xs">
                            {row.method}
                          </td>
                          <td className="py-3.5 pr-4 text-on-surface-variant tabular-nums">
                            {row.specification}
                          </td>
                          <td className="py-3.5 pr-4 text-bone tabular-nums font-semibold">
                            {row.result}
                          </td>
                          <td className="py-3.5 text-xs font-semibold text-secondary">
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="text-xs text-on-surface-variant">
                  Demonstration analytical values shown for preview only until live laboratory COA records are connected.
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Public Ledger */}
      <section className="bg-obsidian/48 py-16 lg:py-24 px-4 lg:px-8 border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto flex flex-col gap-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                Sample Public Ledger
              </span>
              <h2 className="font-display text-4xl lg:text-5xl uppercase text-bone mt-1">
                Recent Verified Production Lots.
              </h2>
            </div>
            <span className="text-xs uppercase tracking-wider text-on-surface-variant">
              Select any lot to inspect
            </span>
          </div>

          <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface-container">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  <th className="p-4">Lot Code</th>
                  <th className="p-4">Product</th>
                  <th className="p-4">Potency Assay</th>
                  <th className="p-4">Heavy Metals</th>
                  <th className="p-4">Microbial</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y divide-outline-variant">
                {Object.values(BATCH_RECORDS).map((rec) => (
                  <tr
                    key={rec.lotCode}
                    className={`transition-colors ${
                      rec.lotCode === activeLot
                        ? 'bg-primary/10'
                        : 'hover:bg-surface-container-high'
                    }`}
                  >
                    <td className="p-4 font-semibold text-bone tabular-nums whitespace-nowrap">
                      {rec.lotCode}
                    </td>
                    <td className="p-4 text-bone whitespace-nowrap">
                      {rec.productName} ({rec.flavor.split('·')[0].trim()})
                    </td>
                    <td className="p-4 text-secondary tabular-nums whitespace-nowrap">
                      {rec.potencySummary}
                    </td>
                    <td className="p-4 text-on-surface-variant tabular-nums whitespace-nowrap">
                      {rec.heavyMetalsSummary}
                    </td>
                    <td className="p-4 text-on-surface-variant whitespace-nowrap">
                      {rec.microbialSummary}
                    </td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => loadBatch(rec.lotCode, true)}
                        className="text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testing Methodology */}
      <section className="bg-surface-container-low/58 py-16 lg:py-24 px-4 lg:px-8">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-wider text-primary">
              Stage 01 · Identity &amp; Potency
            </span>
            <h3 className="text-xl font-semibold text-bone">HPLC &amp; Kjeldahl Assay</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Confirms active ingredient concentrations match the exact milligram amounts printed on the label.
            </p>
          </div>
          <div className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-wider text-primary">
              Stage 02 · Heavy Metals
            </span>
            <h3 className="text-xl font-semibold text-bone">ICP-MS Screening</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Measures lead, arsenic, cadmium, and mercury down to parts per billion against USP limits.
            </p>
          </div>
          <div className="rounded-md bg-surface-container border border-outline-variant p-8 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-wider text-primary">
              Stage 03 · Microbiology
            </span>
            <h3 className="text-xl font-semibold text-bone">Pathogen Clearance</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Every finished lot is screened for total plate count, yeast, mold, E. coli, and Salmonella before shipping.
            </p>
          </div>
        </div>
      </section>

      {/* Full COA Sheet Modal */}
      {coaModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full Certificate of Analysis Sheet"
          className="fixed inset-0 z-50 bg-obsidian/92 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
          onClick={() => setCoaModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-lg bg-surface-container border border-outline-variant p-6 sm:p-8 flex flex-col gap-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <span className="text-xs uppercase tracking-wider text-secondary">
                  Demonstration Certificate of Analysis
                </span>
                <h3 className="font-display text-3xl uppercase text-bone tabular-nums mt-1">
                  Lot #{data.lotCode} — {data.productName}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCoaModalOpen(false)}
                aria-label="Close COA modal"
                className="w-9 h-9 rounded border border-outline-variant flex items-center justify-center text-bone hover:border-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed">
              Sample record for preview purposes: manufactured <strong className="text-bone tabular-nums">{data.mfgDate}</strong>, expires <strong className="text-bone tabular-nums">{data.expDate}</strong>. Connect your third-party laboratory portal API to serve signed PDF certificates.
            </p>
            <div className="rounded bg-surface-container-low border border-outline-variant p-4 text-xs flex flex-col gap-2">
              {data.assays.map((row) => (
                <div
                  key={row.parameter}
                  className="flex items-center justify-between gap-4 tabular-nums"
                >
                  <span className="text-on-surface-variant">{row.parameter}</span>
                  <span className="text-bone font-medium">
                    {row.result} · <span className="text-secondary">{row.status}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded border border-outline-variant text-xs font-semibold uppercase tracking-wider text-bone hover:border-bone"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Sheet</span>
              </button>
              <button
                type="button"
                onClick={() => setCoaModalOpen(false)}
                className="px-5 py-2.5 rounded bg-primary text-on-primary text-xs font-semibold uppercase tracking-wider"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
