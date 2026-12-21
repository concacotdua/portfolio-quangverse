import React, { useEffect, useRef, useState } from 'react';

export interface BenchmarkVisualizerProps {
  className?: string;
  lang?: 'en' | 'vi';
  legacyUs?: number;
  rustUs?: number;
  title?: string;
  subtitle?: string;
}

type MetricMode = 'latency' | 'throughput';

export const BenchmarkVisualizer: React.FC<BenchmarkVisualizerProps> = ({
  className = '',
  lang = 'en',
  legacyUs = 17,
  rustUs = 7,
  title,
  subtitle,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<MetricMode>('latency');
  const [progress, setProgress] = useState(0);
  const [runKey, setRunKey] = useState(0);
  const [inView, setInView] = useState(false);

  const speedup = legacyUs / rustUs;
  const reductionPct = ((legacyUs - rustUs) / legacyUs) * 100;
  const legacyOps = Math.round(1_000_000 / legacyUs);
  const rustOps = Math.round(1_000_000 / rustUs);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setProgress(1);
      return;
    }

    let rafId = 0;
    const duration = 950;
    const start = performance.now();
    setProgress(0);

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, runKey, mode]);

  const copy =
    lang === 'vi'
      ? {
          title: title ?? 'Gióng Runtime (PR #500) · Fast Gzip Benchmark',
          subtitle:
            subtitle ??
            'Nén gzip level 1 (≤16 KiB) trên Rust io_uring runtime · Kiểm chứng trên AMD64 & ARM64',
          latencyTab: 'Độ trễ (µs)',
          throughputTab: 'Thông lượng (ops/s)',
          replay: 'Chạy lại',
          legacyLabel: 'Baseline (Default Gzip)',
          rustLabel: 'Gióng Fast Gzip (Level 1)',
          faster: 'nhanh hơn',
          saved: 'giảm CPU time',
        }
      : {
          title: title ?? 'Gióng Runtime (PR #500) · Fast Gzip Benchmark',
          subtitle:
            subtitle ??
            'Opt-in fast gzip (level 1, ≤16 KiB) on Rust io_uring runtime · Verified on AMD64 & ARM64',
          latencyTab: 'Latency (µs)',
          throughputTab: 'Throughput (ops/s)',
          replay: 'Replay',
          legacyLabel: 'Baseline (Default Gzip)',
          rustLabel: 'Gióng Fast Gzip (Level 1)',
          faster: 'faster',
          saved: 'CPU time cut',
        };

  const legacyWidth =
    mode === 'latency' ? 100 * progress : (legacyOps / rustOps) * 100 * progress;
  const rustWidth =
    mode === 'latency' ? (rustUs / legacyUs) * 100 * progress : 100 * progress;

  const displayLegacy =
    mode === 'latency'
      ? `${(legacyUs * progress).toFixed(1)} µs`
      : `${Math.round(legacyOps * progress).toLocaleString()} /s`;
  const displayRust =
    mode === 'latency'
      ? `${(rustUs * progress).toFixed(1)} µs`
      : `${Math.round(rustOps * progress).toLocaleString()} /s`;

  return (
    <div
      ref={rootRef}
      className={`rounded-2xl border border-white/10 bg-slate-900/75 p-6 backdrop-blur-md ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            ~{speedup.toFixed(1)}x {copy.faster} · -{reductionPct.toFixed(0)}%{' '}
            {copy.saved}
          </div>
          <h3 className="mt-3 text-lg font-semibold text-white">{copy.title}</h3>
          <p className="mt-1 text-sm text-slate-400">{copy.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/10 bg-slate-950/80 p-1 text-xs">
            <button
              type="button"
              onClick={() => setMode('latency')}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                mode === 'latency'
                  ? 'bg-sky-400/20 text-sky-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {copy.latencyTab}
            </button>
            <button
              type="button"
              onClick={() => setMode('throughput')}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                mode === 'throughput'
                  ? 'bg-emerald-400/20 text-emerald-300'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {copy.throughputTab}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setRunKey((k) => k + 1)}
            className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/40 hover:text-white"
          >
            {copy.replay}
          </button>
        </div>
      </div>

      <div className="mt-6 space-y-5">
        {/* Baseline bar */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-300">{copy.legacyLabel}</span>
            <span className="font-mono font-semibold text-slate-300">
              {displayLegacy}
            </span>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-slate-500 to-slate-400 transition-[width] duration-75"
              style={{ width: `${Math.max(2, legacyWidth)}%` }}
            />
          </div>
        </div>

        {/* Rust optimized bar */}
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-emerald-300">{copy.rustLabel}</span>
            <span className="font-mono font-semibold text-emerald-300">
              {displayRust}
            </span>
          </div>
          <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-800/90">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400 shadow-[0_0_16px_rgba(16,185,129,0.55)] transition-[width] duration-75"
              style={{ width: `${Math.max(2, rustWidth)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BenchmarkVisualizer;
