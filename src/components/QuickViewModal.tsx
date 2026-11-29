import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Heart, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

export const QuickViewModal: React.FC = () => {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isWishlisted,
    navigate,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes[Math.min(1, quickViewProduct.sizes.length - 1)] || 'M');
      setSelectedColor(quickViewProduct.colors[0]?.name || 'Obsidian');
      setActiveImageIdx(0);
    }
  }, [quickViewProduct]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && quickViewProduct) setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const wishlisted = isWishlisted(quickViewProduct.id);
  const currentFrame = quickViewProduct.gallery[activeImageIdx] ?? quickViewProduct.primaryImage;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${quickViewProduct.name}`}
    >
      <div
        className="absolute inset-0 bg-[#111111]/50 backdrop-blur-[3px]"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-2xl border border-[#111111]/12 bg-[#F5F4F1] shadow-2xl md:grid-cols-2">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#111111]/10 bg-[#F5F4F1]/90 text-[#111111] transition-colors hover:bg-[#111111] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image Frame */}
        <div className="bg-[#ECEAE4] p-4 sm:p-6 flex flex-col gap-3">
          <div className="overflow-hidden rounded-xl">
            <ProductImage primary={currentFrame} aspectClass="aspect-[3/4]" />
          </div>
          {quickViewProduct.gallery.length > 1 && (
            <div className="flex gap-2">
              {quickViewProduct.gallery.map((frame, idx) => (
                <button
                  key={frame.label ?? idx}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-16 overflow-hidden rounded-lg border transition-all ${
                    activeImageIdx === idx
                      ? 'border-[#111111] ring-1 ring-[#111111]'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductImage primary={frame} aspectClass="aspect-[3/4]" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details Module */}
        <div className="flex flex-col justify-between p-6 sm:p-8">
          <div>
            <p className="text-xs text-[#6B6965]">
              {quickViewProduct.category} · {quickViewProduct.collection}
            </p>
            <h3 className="mt-2 text-2xl font-medium tracking-tight text-[#111111]">
              {quickViewProduct.name}
            </h3>
            <p className="mt-2 text-lg font-medium text-[#111111] tabular">
              ${quickViewProduct.price.toLocaleString()}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#6B6965]">
              {quickViewProduct.description}
            </p>

            {/* Color Selection */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B6965]">Color</span>
                <span className="font-medium text-[#111111]">{selectedColor}</span>
              </div>
              <div className="mt-2.5 flex items-center gap-2.5">
                {quickViewProduct.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    aria-label={c.name}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition-all ${
                      selectedColor === c.name
                        ? 'border-[#111111] ring-2 ring-[#C85A32]/30'
                        : 'border-[#111111]/15 hover:border-[#111111]/50'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full" style={{ backgroundColor: c.hex }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#6B6965]">Size</span>
                <span className="text-[#6B6965]">{quickViewProduct.fit.split('.')[0]}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {quickViewProduct.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[3rem] rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                      selectedSize === size
                        ? 'border-[#111111] bg-[#111111] text-[#F5F4F1]'
                        : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3 pt-4 border-t border-[#111111]/10">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  addToCart(quickViewProduct.id, selectedSize, selectedColor, 1, true);
                  setQuickViewProduct(null);
                }}
                className="flex-1 rounded-lg bg-[#111111] py-3.5 px-5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
              >
                Add to Bag
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-label="Toggle wishlist"
                className={`flex h-12 w-12 items-center justify-center rounded-lg border transition-colors ${
                  wishlisted
                    ? 'border-[#C85A32] bg-[#C85A32] text-white'
                    : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                <Heart className="h-4 w-4" fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              onClick={() => navigate({ page: 'product', productId: quickViewProduct.id })}
              className="flex w-full items-center justify-center gap-1.5 py-2 text-xs font-medium text-[#6B6965] transition-colors hover:text-[#111111]"
            >
              <span>Inspect Full Details & Fabric Specs</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
