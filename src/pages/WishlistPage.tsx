import React from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DotDisplay } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';

export const WishlistPage: React.FC = () => {
  const { wishlist, getProduct, toggleWishlist, addToCart, navigate } = useStore();

  const savedProducts = wishlist
    .map((id) => getProduct(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="flex flex-col justify-between gap-4 border-b border-[#111111]/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
            PERSONAL ARCHIVE
          </p>
          <DotDisplay as="h1" variant="led-sm" className="mt-2 text-4xl sm:text-5xl">
            WISHLIST
          </DotDisplay>
        </div>
        <span className="text-xs text-[#6B6965] tabular">
          {savedProducts.length} saved piece(s)
        </span>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-[#111111]/10 bg-white px-6 py-24 text-center">
          <Heart className="h-9 w-9 text-[#6B6965]" strokeWidth={1.3} />
          <DotDisplay as="h2" variant="gothic" className="mt-5 text-2xl">
            NO SAVED GARMENTS
          </DotDisplay>
          <p className="mt-2 max-w-sm text-sm text-[#6B6965]">
            Bookmark coats, knitwear, and architectural objects while exploring the 2026 collection.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'All' })}
            className="mt-7 rounded-full bg-[#111111] px-7 py-3.5 text-sm font-medium text-[#F5F4F1] hover:bg-[#C85A32]"
          >
            Explore Catalog
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product) => {
            const defaultSize = product.sizes[Math.min(1, product.sizes.length - 1)] || 'OS';
            const defaultColor = product.colors[0]?.name || 'Obsidian';
            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-[#111111]/10 bg-white p-4"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'product', productId: product.id })}
                    className="w-full overflow-hidden rounded-xl border border-[#111111]/8"
                  >
                    <ProductImage primary={product.primaryImage} aspectClass="aspect-[3/4]" />
                  </button>

                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#6B6965]">
                        {product.category} · {product.collection}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'product', productId: product.id })}
                        className="mt-1 text-left text-base font-medium text-[#111111] hover:text-[#C85A32]"
                      >
                        {product.name}
                      </button>
                    </div>
                    <span className="text-base font-medium text-[#111111] tabular shrink-0">
                      ${product.price.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-[#111111]/8 pt-4">
                  <button
                    type="button"
                    onClick={() => addToCart(product.id, defaultSize, defaultColor, 1, true)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#111111] py-2.5 px-4 text-xs font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Move to Bag ({defaultSize})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#111111]/12 text-[#6B6965] hover:border-[#111111] hover:text-[#111111]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
