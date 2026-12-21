import type { Lang } from '../../data/profile';

// A folded corner and a solid registration dot tie the marks together.
const steps = [
  {
    id: 'dispatch',
    vi: ['Điều phối thợ', 'Theo chi nhánh'],
    en: ['Dispatch', 'Book by branch'],
    plate: 'M4 10a8 8 0 1 1 16 0q0 5-8 12-8-7-8-12Z',
    ink: 'M9 4a7 7 0 0 0-4 6q0 4 7 11 7-7 7-11a7 7 0 0 0-3-6M9 14v-2a3 3 0 0 1 6 0v2M8 14h8',
    dot: [12, 6],
  },
  {
    id: 'quote',
    vi: ['Báo giá', 'Theo phiên bản'],
    en: ['Quotes', 'Version history'],
    plate: 'M7 3h9l5 5v10H7Z',
    ink: 'M7 3h9l5 5v10H7ZM16 3v5h5M3 7v14h13M11 10h1m-1 4h5',
    dot: [16, 10],
  },
  {
    id: 'records',
    vi: ['Nghiệm thu', 'Chứng từ trên S3'],
    en: ['Sign-off', 'S3 documents'],
    plate: 'M3 9h18l-2 12H5Z',
    ink: 'M4 10V5h6l2 3h7v2M3 11h18l-2 10H5ZM9 15l2 2 4-4',
    dot: [19, 5],
  },
  {
    id: 'wallet',
    vi: ['Ví chung', 'Đối soát kế toán'],
    en: ['Shared wallet', 'Reconciliation'],
    plate: 'M3 7h17v13H3Z',
    ink: 'M3 9V7q0-2 2-2l11-2v4M19 11V7H5a2 2 0 0 0-2 2v9q0 2 2 2h14v-3M21 11h-5a3 3 0 0 0 0 6h5Z',
    dot: [16, 14],
  },
] as const;

export function BusinessFlow({ lang }: { lang: Lang }) {
  return (
    <dl className="business-flow">
      {steps.map(({ id, ink, plate, dot, ...copy }) => (
        <div key={id} data-step={id}>
          <dt>
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d={plate} opacity=".16" />
              <path d={ink} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={dot[0]} cy={dot[1]} r="1.35" />
            </svg>
            {copy[lang][0]}
          </dt>
          <dd>{copy[lang][1]}</dd>
        </div>
      ))}
    </dl>
  );
}
