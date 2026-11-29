import React, { useState } from 'react';
import { ProductImageFrame } from '../types';

interface ProductImageProps {
  primary: ProductImageFrame;
  hover?: ProductImageFrame;
  className?: string;
  aspectClass?: string;
  isHovered?: boolean;
  priority?: boolean;
}

/**
 * Resilient editorial image frame with smooth compositor-only hover transition
 * and Zero-Broken-Image styled editorial fallback.
 */
export const ProductImage: React.FC<ProductImageProps> = ({
  primary,
  hover,
  className = '',
  aspectClass = 'aspect-[3/4]',
  isHovered = false,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);

  const primaryScale = primary.scale ?? 1;
  const hoverScale = hover?.scale ?? primaryScale * 1.07;

  return (
    <div
      className={`relative overflow-hidden bg-[#ECEAE4] select-none ${aspectClass} ${className}`}
    >
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#ECEAE4] bg-dot-subtle p-6 text-center">
          <span className="font-dot-matrix text-2xl text-[#111111] tracking-widest">KOVA</span>
          <span className="mt-2 text-xs text-[#6B6965] max-w-[16rem]">{primary.alt}</span>
        </div>
      ) : (
        <>
          <img
            src={primary.src}
            alt={primary.alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
            style={{
              objectPosition: primary.objectPosition ?? '50% 20%',
              transform: isHovered
                ? hover
                  ? `scale(${primaryScale * 1.04})`
                  : `scale(${primaryScale * 1.06})`
                : `scale(${primaryScale})`,
              opacity: isHovered && hover ? 0 : 1,
            }}
          />
          {hover && (
            <img
              src={hover.src}
              alt={hover.alt}
              referrerPolicy="no-referrer"
              loading="lazy"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
              style={{
                objectPosition: hover.objectPosition ?? '50% 25%',
                transform: isHovered ? `scale(${hoverScale})` : `scale(${hoverScale * 0.96})`,
                opacity: isHovered ? 1 : 0,
              }}
            />
          )}
        </>
      )}
    </div>
  );
};
