import React, { useEffect, useRef, useState } from 'react';

export interface TextRevealProps {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  delay?: number;
  stagger?: number;
  mode?: 'word' | 'line';
  once?: boolean;
}

export const TextReveal: React.FC<TextRevealProps> = ({
  text,
  className = '',
  as: Tag = 'div',
  delay = 0,
  stagger = 42,
  mode = 'word',
  once = true,
}) => {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setVisible(true);
      return;
    }

    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const segments = mode === 'line' ? text.split('\n') : text.split(' ');

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
      }}
      className={className}
    >
      {segments.map((segment, idx) => (
        <span
          key={`${segment}-${idx}`}
          className={
            mode === 'line'
              ? 'block overflow-hidden'
              : 'mr-[0.28em] inline-block overflow-hidden align-bottom last:mr-0'
          }
        >
          <span
            className="inline-block will-change-transform"
            style={{
              transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 110%, 0)',
              opacity: visible ? 1 : 0,
              filter: visible ? 'blur(0px)' : 'blur(4px)',
              transition: `transform 620ms cubic-bezier(0.22, 1, 0.36, 1) ${delay + idx * stagger}ms, opacity 520ms ease ${delay + idx * stagger}ms, filter 520ms ease ${delay + idx * stagger}ms`,
            }}
          >
            {segment}
          </span>
        </span>
      ))}
    </Tag>
  );
};

export default TextReveal;
