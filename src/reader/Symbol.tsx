const symbols: Record<string, string> = {
  Portal: 'M3 20V8l9-5 9 5v12H3Zm5 0v-8h8v8M3 9h18',
  'Ops CMS': 'M3 4h18v16H3ZM3 9h18M9 9v11M13 13h4m-4 3h3',
  API: 'M9 6l-6 6 6 6m6-12 6 6-6 6M14 3l-4 18',
  MySQL: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  'Private S3': 'M4 10h16v11H4ZM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  Prometheus: 'M2 13h5l3-9 4 16 3-10 2 3h3',
  'Web GIS': 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15m6-12v15',
  'Node.js': 'M12 2l9 5v10l-9 5-9-5V7ZM8 15V9l8 6V9',
  HTTP: 'M3 7h17l-4-4m5 14H4l4 4',
  '≤ 16 KiB?': 'M12 2l10 10-10 10L2 12ZM14 9l-5 3 5 3',
  'Fast gzip': 'M4 6l6 6-6 6M13 6l6 6-6 6',
  Rust: 'M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M10 16V8h3a2 2 0 0 1 0 4h-3m3 0 2 4',
};
export function SymbolMark({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={symbols[name] ?? symbols.MySQL} />
    </svg>
  );
}
