import React, { useRef, useState } from 'react';

export interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  strength?: number;
  variant?: 'primary' | 'secondary' | 'ghost';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  ariaLabel?: string;
  'aria-label'?: string;
}

const VARIANT_CLASSES: Record<NonNullable<MagneticButtonProps['variant']>, string> = {
  primary:
    'bg-gradient-to-r from-sky-400 via-cyan-400 to-emerald-400 text-slate-950 font-semibold shadow-[0_0_28px_rgba(56,189,248,0.32)] hover:shadow-[0_0_38px_rgba(16,185,129,0.45)]',
  secondary:
    'border border-white/15 bg-white/5 text-slate-100 backdrop-blur-md hover:border-sky-400/50 hover:bg-white/10',
  ghost:
    'text-slate-200 hover:text-white hover:bg-white/5',
};

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  strength = 0.28,
  variant = 'primary',
  type = 'button',
  disabled = false,
  ariaLabel,
  'aria-label': ariaLabelAttr,
}) => {
  const resolvedAriaLabel = ariaLabelAttr ?? ariaLabel;
  const ref = useRef<HTMLElement | null>(null);
  const rectRef = useRef<{ cx: number; cy: number } | null>(null);
  const reducedMotionRef = useRef<boolean>(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const handleMouseEnter = () => {
    if (disabled) return;
    reducedMotionRef.current =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = ref.current;
    if (el) {
      const r = el.getBoundingClientRect();
      rectRef.current = { cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (disabled || reducedMotionRef.current) return;
    const rect = rectRef.current;
    if (!rect) return;
    const dx = (e.clientX - rect.cx) * strength;
    const dy = (e.clientY - rect.cy) * strength;
    setOffset({ x: dx, y: dy });
    setActive(true);
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    setOffset({ x: 0, y: 0 });
    setActive(false);
  };

  const baseClasses =
    'group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full px-6 py-3 text-sm tracking-tight select-none cursor-pointer will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:pointer-events-none disabled:opacity-50';

  const outerStyle: React.CSSProperties = {
    transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
    transition: active
      ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease'
      : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease',
  };

  const innerStyle: React.CSSProperties = {
    transform: `translate3d(${(offset.x * 0.22).toFixed(2)}px, ${(offset.y * 0.22).toFixed(2)}px, 0)`,
    transition: active
      ? 'transform 140ms cubic-bezier(0.22, 1, 0.36, 1)'
      : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
  };

  const content = (
    <>
      {variant === 'primary' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
        />
      )}
      <span className="relative z-10 inline-flex items-center gap-2" style={innerStyle}>
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <a
        ref={(node) => {
          ref.current = node;
        }}
        href={href}
        target={target}
        rel={rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined)}
        onClick={onClick}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={resolvedAriaLabel}
        className={`${baseClasses} ${VARIANT_CLASSES[variant]} ${className}`}
        style={outerStyle}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={ariaLabel}
      className={`${baseClasses} ${VARIANT_CLASSES[variant]} ${className}`}
      style={outerStyle}
    >
      {content}
    </button>
  );
};

export default MagneticButton;
