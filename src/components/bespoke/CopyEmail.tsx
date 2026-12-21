import { useEffect, useState } from 'react';
import { PROFILE, type Lang } from '../../data/profile';

const messages = {
  vi: { idle: 'Sao chép email', done: 'Đã sao chép', error: 'Không thể sao chép' },
  en: { idle: 'Copy email', done: 'Copied', error: 'Copy failed' },
};

export function CopyEmail({ lang }: { lang: Lang }) {
  const [status, setStatus] = useState<'idle' | 'done' | 'error'>('idle');
  useEffect(() => {
    if (status === 'idle') return;
    const timer = window.setTimeout(() => setStatus('idle'), 2200);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  return (
    <button type="button" className="copy-email" onClick={copy}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 16H3V3h10l3 3" />
        <path d="M8 8h10l3 3v10H8Z" fill="currentColor" fillOpacity=".13" />
        {status === 'done' && <path className="receipt-tick" pathLength="1" d="m11 15 2 2 5-5" />}
        {status === 'error' && <path d="m12 12 5 5m0-5-5 5" />}
      </svg>
      <span aria-live="polite">{messages[lang][status]}</span>
    </button>
  );
}
