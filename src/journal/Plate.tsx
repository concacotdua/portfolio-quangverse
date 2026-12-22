export function Plate({ id }: { id: number }) {
  return (
    <svg
      className={'plate plate-' + id}
      viewBox="0 0 360 190"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
    >
      <path d="M18 25v-9h9m306 0h9v9M18 165v9h9m306 0h9v-9" opacity=".6" />
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} opacity=".18" strokeDasharray="1.5 8" d={'M' + (36 + i * 16) + ' 20v150'} />
      ))}
      {id === 0 ? (
        Array.from({ length: 19 }, (_, i) => (
          <path
            key={i}
            strokeWidth={i === 9 ? 3 : 1.25}
            opacity={0.6 + 0.4 * Math.cos(i)}
            d={
              'M38 ' +
              (32 + i * 7) +
              ' H96 C176 ' +
              (32 + i * 7) +
              ' 154 ' +
              (75 + i * 2.2) +
              ' 233 ' +
              (75 + i * 2.2) +
              ' H322'
            }
          />
        ))
      ) : id === 1 ? (
        <>
          {Array.from({ length: 15 }, (_, i) => (
            <rect
              key={i}
              x="-16"
              y="-16"
              width="32"
              height="32"
              rx="6"
              transform={
                'translate(' +
                (51 + i * 18.3) +
                ' ' +
                (133 - 81 * Math.sin((i * Math.PI) / 14)) +
                ') rotate(' +
                (i * 7 - 49) +
                ')'
              }
              opacity={i === 7 ? 1 : 0.48}
              strokeWidth={i === 7 ? 3 : 1.3}
            />
          ))}
          <path d="M49 96V62h40M49 62l30 28M310 96V62h-40m40 0-30 28" />
        </>
      ) : (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={'M38 ' + (43 + i * 26) + 'h87l37 ' + (26 - i * 13)} />
          ))}
          <path d="M162 41l38 18v64l-38 20zM174 49v86M186 54v76M201 91h56q12 0 12-15V51h43M201 91h111M201 91h37q12 0 12 15v30h62" />
          {[51, 91, 136].map((y) => (
            <circle key={y} cx="316" cy={y} r="5" />
          ))}
        </>
      )}
    </svg>
  );
}
