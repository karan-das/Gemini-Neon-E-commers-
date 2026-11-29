import React, { useRef } from 'react';
import gsap from 'gsap';

interface DotDisplayProps {
  children: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
  variant?: 'led' | 'led-sm' | 'gothic';
  tone?: 'dark' | 'light' | 'accent';
  className?: string;
}

/**
 * Signature KOVA Dot-Matrix / LED Dot Typography component.
 * - `led`: Large circular dot-matrix display text rendered via crisp radial dot grid.
 * - `led-sm`: Medium circular LED display text for feature titles and numbers.
 * - `gothic`: DotGothic16 precision dot-matrix typeface for section headings, indices, and numbers.
 */
export const DotDisplay: React.FC<DotDisplayProps> = ({
  children,
  as: Tag = 'h2',
  variant = 'gothic',
  tone = 'dark',
  className = '',
}) => {
  const dotColor =
    tone === 'light' ? '#F5F4F1' : tone === 'accent' ? '#C85A32' : '#111111';

  if (variant === 'led' || variant === 'led-sm') {
    return (
      <Tag
        className={`${variant === 'led' ? 'dot-matrix-led' : 'dot-matrix-led-sm'} ${className}`}
        style={{ '--dot-color': dotColor } as React.CSSProperties}
      >
        {children}
      </Tag>
    );
  }

  const textColor =
    tone === 'light'
      ? 'text-[#F5F4F1]'
      : tone === 'accent'
      ? 'text-[#C85A32]'
      : 'text-[#111111]';

  return (
    <Tag className={`font-dot-matrix uppercase ${textColor} ${className}`}>
      {children}
    </Tag>
  );
};

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number;
}

/**
 * Subtle GSAP-powered magnetic button for primary luxury CTAs.
 * Respects reduced motion preferences and only animates compositor transforms.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  strength = 0.22,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...rest
}) => {
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseMove?.(e);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - rect.left - rect.width / 2;
    const relY = e.clientY - rect.top - rect.height / 2;
    gsap.to(el, {
      x: relX * strength,
      y: relY * strength,
      duration: 0.3,
      ease: 'power2.out',
    });
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    onMouseLeave?.(e);
    const el = btnRef.current;
    if (!el) return;
    gsap.to(el, {
      x: 0,
      y: 0,
      duration: 0.45,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      {...rest}
    >
      {children}
    </button>
  );
};
