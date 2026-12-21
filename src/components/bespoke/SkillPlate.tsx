import type { SkillGroup } from '../../data/profile';

const plates = {
  frontend: (
    <>
      <path className="tint" d="m12 28 47-17 23 14v44L35 86 12 72Z" />
      <path d="m12 61 47-17 23 14v11L35 86 12 72ZM12 61l23 14 47-17M35 75v11M20 71l8 5" />
      <path strokeDasharray="2 4" d="M12 29v28m47-44v27m23-15v28" />
      <g className="plate-lift">
        <path className="face" d="m20 29 54-19v40L20 69Z" />
        <path d="m20 38 54-19M26 32l1-.4m4-1.4 1-.4m4-1.4 1-.4M26 44l14-5v15l-14 5Zm20-7 21-7m-21 13 15-5m-15 11 10-3" />
        <path className="tint" d="m26 44 14-5v15l-14 5Z" />
      </g>
    </>
  ),
  backend: (
    <>
      <path className="tint" d="M20 26h56v43a28 12 0 0 1-56 0Z" />
      {[55, 36].map(y => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path className="face" d="M20 0a28 12 0 0 0 56 0v14a28 12 0 0 1-56 0Z" />
          <path d="m27 13 8 3m29-1 1-.4m4-1.6 1-.5" />
        </g>
      ))}
      <g className="plate-lift">
        <path className="face" d="M20 22h56v14a28 12 0 0 1-56 0Z" />
        <ellipse className="face" cx="48" cy="22" rx="28" ry="12" />
        <ellipse className="tint" cx="48" cy="22" rx="16" ry="6" />
        <path d="m27 35 8 3m29-1 1-.4m4-1.6 1-.5" />
      </g>
    </>
  ),
  'ops-ai': (
    <>
      <path className="face" d="m10 59 38-20 38 20v7L48 86 10 66ZM10 59l38 20 38-20M48 79v7" />
      <path d="m20 59 28-15 28 15-28 15Zm7-4-10-5h-6m58 5 10-5h6M37 65l-9 5m31-5 9 5" />
      <path strokeDasharray="2 4" d="M18 30v26m60-26v26M48 47v23" />
      <g className="plate-lift">
        <path className="face" d="M18 26 48 10l30 16v9L48 51 18 35ZM18 26l30 16 30-16M48 42v9" />
        <path className="tint" d="m28 26 20-11 20 11-20 11Z" />
        <path d="m39 27 8-5 10 4-9 5-9-4Zm9 4 7 2" />
      </g>
    </>
  ),
  education: (
    <>
      <path className="tint" d="m9 32 26-11 26 11 26-11v46L61 78 35 67 9 78Z" />
      <path d="M35 21v46m26-35v46M10 52q15 4 23-7t25 7 28-7M10 61q13 3 22-6t24 5 30-6" />
      <g className="plate-lift">
        <path className="face" d="M48 46Q34 30 34 22a14 14 0 1 1 28 0q0 8-14 24Z" />
        <circle cx="48" cy="22" r="5" />
      </g>
    </>
  ),
} satisfies Record<SkillGroup['id'] | 'education', React.ReactNode>;

export function SkillPlate({ name }: { name: keyof typeof plates }) {
  return (
    <svg className="skill-plate" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"
      fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {plates[name]}
    </svg>
  );
}
