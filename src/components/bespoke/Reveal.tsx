import type { ComponentProps } from 'react';
import { useReveal } from '../../hooks/useReveal';
export function Reveal({
  delay = 0,
  className = '',
  ...props
}: ComponentProps<'div'> & { delay?: number }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      {...props}
      ref={ref}
      className={'chapter-reveal ' + className}
      style={{ transitionDelay: delay + 'ms' }}
    />
  );
}
