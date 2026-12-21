import { useInView } from 'motion/react';
import { useId, useRef, useState } from 'react';
import type { Lang } from '../../data/profile';
import './benchmark.css';

// Compression-only medians (#429) and closed-loop service runs (#500)
// are different workloads. Never extrapolate request rates from microseconds.
const tests = [
  {
    vi: 'Thời gian nén',
    en: 'Compression time',
    unit: 'µs',
    pr: 429,
    samples: [
      { label: 'AMD64', before: 17, after: 7 },
      { label: 'ARM64', before: 18, after: 9 },
    ],
  },
  {
    vi: 'Thông lượng',
    en: 'Throughput',
    unit: 'req/s',
    pr: 500,
    samples: [
      { label: '1 worker', before: 28967, after: 42293 },
      { label: '4 workers', before: 112356, after: 161176 },
    ],
  },
];

function CompressionMark() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M3 7 15 3l7 9 7-9 12 4-10 10H13Z" fill="currentColor" fillOpacity=".12" />
      <path d="m3 14 10 9h18l10-9M3 21l10 8h18l10-8" opacity=".65" />
      <path d="M13 34h18v6H13z" fill="currentColor" fillOpacity=".23" />
      <path d="M17 37h2m3 0h1m3 0h1" />
    </svg>
  );
}

export function BenchmarkVisualizer({ lang }: { lang: Lang }) {
  const vi = lang === 'vi';
  const [mode, setMode] = useState(0);
  const [sample, setSample] = useState(0);
  const [replay, setReplay] = useState(0);
  const root = useRef<HTMLElement>(null);
  const visible = useInView(root, { once: true, amount: 0.3 });
  const test = tests[mode];
  const { before, after } = test.samples[sample];
  const fmt = new Intl.NumberFormat(vi ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });
  const label = useId();
  const hatch = useId();
  const peak = Math.max(before, after);
  const share = Math.min(before, after) / peak;
  const change = ((after - before) / before) * 100;

  return (
    <section ref={root} className="gzip" data-visible={visible} aria-labelledby={label}>
      <header>
        <CompressionMark />
        <h4 id={label}>Fast Gzip</h4>
        <a
          href={`https://github.com/giong-run/Giong/pull/${test.pr}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {vi ? 'Nguồn' : 'Source'} #{test.pr} ↗
        </a>
      </header>
      <div className="gzip-controls">
        <div role="group" aria-label={vi ? 'Chỉ số' : 'Metric'}>
          {tests.map((t, i) => (
            <button
              key={t.pr}
              type="button"
              aria-pressed={i === mode}
              onClick={() => {
                if (mode === i) return;
                setMode(i);
                setSample(0);
              }}
            >
              {t[lang]}
            </button>
          ))}
        </div>
        <div role="group" aria-label={vi ? 'Cấu hình' : 'Configuration'}>
          {test.samples.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-pressed={i === sample}
              onClick={() => setSample(i)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="gzip-result">
          <strong>
            {change < 0 ? '−' : '+'}
            {fmt.format(Math.abs(change))}%
          </strong>
          <span>
            {mode === 0
              ? vi
                ? 'thời gian CPU mỗi lần nén'
                : 'CPU time per compression'
              : vi
                ? 'yêu cầu mỗi giây'
                : 'requests per second'}
          </span>
        </div>
        <div className="gzip-plot" key={mode + '-' + sample + '-' + replay}>
          {[
            [vi ? 'Gzip mặc định' : 'Default gzip', before],
            ['Fast Gzip', after],
          ].map(([name, value]) => (
            <div key={name} className="gzip-row">
              <div>
                {name}
                <b>
                  {fmt.format(Number(value))} {test.unit}
                </b>
              </div>
              <div className="gzip-track" aria-hidden="true">
                <div className="gzip-bar" style={{ width: (Number(value) / peak) * 100 + '%' }} />
                {value !== peak && (
                  <svg width={100 * (1 - share) + '%'} height="100%">
                    <defs>
                      <pattern id={hatch} patternUnits="userSpaceOnUse" width="6" height="6">
                        <path d="M-1 1 1-1M0 6 6 0M5 7 7 5" stroke="currentColor" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill={`url(#${hatch})`} />
                  </svg>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <footer>
        <p>
          {mode === 0
            ? vi
              ? 'Trung vị trên mẫu HTML 5.000 byte · Gzip mức 1'
              : 'Median · 5,000-byte HTML sample · Gzip level 1'
            : vi
              ? 'Toàn dịch vụ · /users · JSON 8.347 byte · Tải vòng kín'
              : 'Full service · /users · 8,347-byte JSON · Closed loop'}
        </p>
        <button
          type="button"
          onClick={() => setReplay((k) => k + 1)}
          title={vi ? 'Phát lại hiệu ứng' : 'Replay animation'}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M2 2v4h4M2 6a6 6 0 1 1 .4 5" />
          </svg>
          {vi ? 'Xem lại' : 'Replay'}
        </button>
      </footer>
    </section>
  );
}
