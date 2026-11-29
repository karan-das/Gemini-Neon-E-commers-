import React, { useState } from 'react';
import { Eye, Heart, Plus } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, className = '' }) => {
  const { navigate, addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const [hovered, setHovered] = useState(false);
  const [showSizes, setShowSizes] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const defaultColor = product.colors[0]?.name ?? 'Obsidian';

  const handleQuickSizeAdd = (e: React.MouseEvent, size: string) => {
    e.stopPropagation();
    addToCart(product.id, size, defaultColor, 1, true);
    setShowSizes(false);
  };

  return (
    <article
      className={`group flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setShowSizes(false);
      }}
    >
      {/* 3:4 Editorial Photography Container */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => navigate({ page: 'product', productId: product.id })}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            navigate({ page: 'product', productId: product.id });
          }
        }}
        className="relative cursor-pointer overflow-hidden rounded-xl border border-[#111111]/8 bg-[#ECEAE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A32]"
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          primary={product.primaryImage}
          hover={product.hoverImage}
          isHovered={hovered}
          aspectClass="aspect-[3/4]"
        />

        {/* Quiet Top-Left Status Label (unboxed text, never a pill cluster) */}
        {(product.isNew || product.isBestSeller) && (
          <span className="pointer-events-none absolute top-3.5 left-3.5 font-dot-matrix text-[11px] tracking-[0.14em] text-[#111111] bg-[#F5F4F1]/85 px-2 py-0.5 rounded-sm backdrop-blur-[2px]">
            {product.isNew ? 'NEW 26' : 'ARCHIVE'}
          </span>
        )}

        {/* Top-Right Wishlist & Quick View Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-[#C85A32] ${
              wishlisted
                ? 'border-[#C85A32] bg-[#C85A32] text-white'
                : 'border-[#111111]/10 bg-[#F5F4F1]/90 text-[#111111] hover:border-[#111111] hover:bg-white'
            }`}
          >
            <Heart className="h-4 w-4" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.75} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/10 bg-[#F5F4F1]/90 text-[#111111] opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 hover:border-[#111111] hover:bg-white"
          >
            <Eye className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Bottom Quick Add Drawer Overlay */}
        <div
          className={`absolute inset-x-3 bottom-3 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            hovered || showSizes ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
          }`}
        >
          {showSizes ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="rounded-lg border border-[#111111]/12 bg-[#F5F4F1]/96 p-2.5 backdrop-blur-sm"
            >
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#6B6965]">
                <span>Select Size</span>
                <span className="tabular">{defaultColor}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => handleQuickSizeAdd(e, size)}
                    className="flex-1 min-w-[2.25rem] rounded-md border border-[#111111]/15 bg-white py-1.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111] hover:bg-[#111111] hover:text-[#F5F4F1] whitespace-nowrap"
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (product.sizes.length === 1) {
                  addToCart(product.id, product.sizes[0], defaultColor, 1, true);
                } else {
                  setShowSizes(true);
                }
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#111111]/92 py-2.5 px-4 text-xs font-medium tracking-wide text-[#F5F4F1] backdrop-blur-sm transition-colors hover:bg-[#C85A32] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Quick Add</span>
            </button>
          )}
        </div>
      </div>

      {/* Minimal Unboxed Product Metadata */}
      <div className="mt-3.5 flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2 text-xs text-[#6B6965]">
          <span className="truncate">
            {product.category} <span aria-hidden="true">·</span> {product.collection}
          </span>
          <div className="flex items-center gap-1 shrink-0" aria-label={`${product.colors.length} color options`}>
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="h-2.5 w-2.5 rounded-full border border-[#111111]/20"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <div className="flex items-baseline justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate({ page: 'product', productId: product.id })}
            className="text-left text-[15px] font-medium text-[#111111] transition-colors hover:text-[#C85A32] line-clamp-1"
          >
            {product.name}
          </button>
          <span className="text-[15px] font-medium text-[#111111] tabular shrink-0">
            ${product.price.toLocaleString()}
          </span>
        </div>
      </div>
    </article>
  );
};
