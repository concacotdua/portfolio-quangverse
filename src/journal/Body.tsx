import type { ReactNode } from 'react';
import type { Block } from './model';
export function Paragraph({ value }: { value: string }) {
  return value
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((s, i) => {
      if (s.startsWith('```'))
        return (
          <pre key={i}>
            <code>{s.slice(3).replace(/```$/, '').trim()}</code>
          </pre>
        );
      if (s.startsWith('- '))
        return (
          <ul key={i}>
            {s.split('\n').map((l, j) => (
              <li key={j}>{l.replace(/^- /, '')}</li>
            ))}
          </ul>
        );
      const Text = s.startsWith('> ') ? 'blockquote' : 'p';
      return (
        <Text key={i}>
          {s
            .replace(/^> /, '')
            .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
            .map((v, k) =>
              k % 2 ? (
                v.startsWith('**') ? (
                  <strong key={k}>{v.slice(2, -2)}</strong>
                ) : (
                  <code key={k}>{v.slice(1, -1)}</code>
                )
              ) : (
                v
              ),
            )}
        </Text>
      );
    });
}
export function Blocks({ sections, demo }: { sections: Block[]; demo?: ReactNode }) {
  return sections.map(([title, a, b], i) => (
    <section key={i} id={'part-' + (i + 1)}>
      <h2>{title}</h2>
      <Paragraph value={a} />
      {b && (
        <div style={{ display: 'contents' }} data-copy="second">
          <Paragraph value={b} />
        </div>
      )}
      {i === 1 && demo}
    </section>
  ));
}
