import React, { useEffect } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

const FREE_SHIPPING_THRESHOLD = 250;

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    cartSubtotal,
    discountAmount,
    getProduct,
    updateCartQuantity,
    removeFromCart,
    navigate,
  } = useStore();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && cartOpen) setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const estimatedTotal = Math.max(0, cartSubtotal - discountAmount);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="absolute inset-0 bg-[#111111]/45 backdrop-blur-[2px] transition-opacity"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-[#F5F4F1] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#111111]/10 px-6 py-5">
          <div>
            <h2 className="font-dot-matrix text-xl tracking-[0.12em] text-[#111111]">
              SHOPPING BAG
            </h2>
            <p className="mt-0.5 text-xs text-[#6B6965] tabular">
              {cart.reduce((sum, i) => sum + i.quantity, 0)} piece(s) selected
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close shopping bag"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#111111]/8"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-[#111111]/8 bg-[#ECEAE4]/60 px-6 py-3">
          <div className="flex items-center justify-between text-xs text-[#111111]">
            {remainingForFreeShipping === 0 ? (
              <span>Complimentary Express Courier unlocked</span>
            ) : (
              <span>
                Add <strong className="tabular">${remainingForFreeShipping.toLocaleString()}</strong> for complimentary courier
              </span>
            )}
            <span className="font-dot-matrix text-[11px] text-[#6B6965] tabular">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#111111]/10">
            <div
              className="h-full bg-[#C85A32] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="h-9 w-9 text-[#6B6965]" strokeWidth={1.3} />
              <p className="mt-4 font-dot-matrix text-lg text-[#111111]">BAG IS EMPTY</p>
              <p className="mt-2 max-w-xs text-sm text-[#6B6965]">
                Explore our 2026 Monolith and Atelier collections to assemble your wardrobe.
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'All' })}
                className="mt-6 rounded-lg bg-[#111111] px-6 py-3 text-xs font-medium tracking-wide text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
              >
                Explore Shop
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#111111]/10">
              {cart.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 py-4 first:pt-0">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', productId: product.id })}
                      className="w-20 shrink-0 overflow-hidden rounded-lg border border-[#111111]/10"
                    >
                      <ProductImage primary={product.primaryImage} aspectClass="aspect-[3/4]" />
                    </button>

                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate({ page: 'product', productId: product.id })}
                            className="text-left text-sm font-medium text-[#111111] hover:text-[#C85A32] line-clamp-1"
                          >
                            {product.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId, item.size, item.color)}
                            aria-label={`Remove ${product.name}`}
                            className="text-[#6B6965] transition-colors hover:text-[#111111]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-[#6B6965]">
                          {item.color} · Size {item.size}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-[#111111]/15 bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.size, item.color, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#111111] hover:bg-[#ECEAE4]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-medium tabular">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.size, item.color, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#111111] hover:bg-[#ECEAE4]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-medium text-[#111111] tabular">
                          ${(product.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && (
          <div className="border-t border-[#111111]/10 bg-white px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#6B6965]">
                <span>Subtotal</span>
                <span className="tabular">${cartSubtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-[#C85A32]">
                  <span>Discount</span>
                  <span className="tabular">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-[#111111]/8 pt-2.5 text-base font-semibold text-[#111111]">
                <span>Estimated Total</span>
                <span className="tabular">${estimatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#111111] py-3.5 px-5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate({ page: 'cart' })}
                className="w-full rounded-lg border border-[#111111]/15 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
              >
                View Full Bag & Apply Code
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
