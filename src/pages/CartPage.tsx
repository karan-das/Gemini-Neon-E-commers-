import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DotDisplay, MagneticButton } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    discountCode,
    discountAmount,
    discountLabel,
    getProduct,
    updateCartQuantity,
    removeFromCart,
    applyDiscountCode,
    removeDiscountCode,
    navigate,
  } = useStore();

  const [codeInput, setCodeInput] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const shippingCost = cartSubtotal >= 250 || cartSubtotal === 0 ? 0 : 15;
  const discountedSubtotal = Math.max(0, cartSubtotal - discountAmount);
  const estimatedTax = Math.round(discountedSubtotal * 0.08 * 100) / 100;
  const grandTotal = Math.round((discountedSubtotal + shippingCost + estimatedTax) * 100) / 100;

  const handleApplyCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyDiscountCode(codeInput);
    setCodeFeedback(res);
    if (res.ok) setCodeInput('');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="border-b border-[#111111]/10 pb-8">
        <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
          ORDER ASSEMBLY
        </p>
        <DotDisplay as="h1" variant="led-sm" className="mt-2 text-4xl sm:text-5xl">
          SHOPPING BAG
        </DotDisplay>
      </div>

      {cart.length === 0 ? (
        <div className="mt-12 flex flex-col items-center justify-center rounded-2xl border border-[#111111]/10 bg-white px-6 py-24 text-center">
          <ShoppingBag className="h-10 w-10 text-[#6B6965]" strokeWidth={1.3} />
          <DotDisplay as="h2" variant="gothic" className="mt-5 text-2xl">
            YOUR BAG IS EMPTY
          </DotDisplay>
          <p className="mt-2 max-w-sm text-sm text-[#6B6965]">
            Explore our architectural wool outerwear, knitwear, and Florentine leather objects.
          </p>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'All' })}
            className="mt-8 rounded-full bg-[#111111] px-7 py-3.5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
          >
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Bag Items List */}
          <div className="lg:col-span-8">
            <div className="divide-y divide-[#111111]/10 rounded-2xl border border-[#111111]/10 bg-white px-6 sm:px-8">
              {cart.map((item) => {
                const product = getProduct(item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.size}-${item.color}`}
                    className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center"
                  >
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'product', productId: product.id })}
                      className="w-28 shrink-0 overflow-hidden rounded-xl border border-[#111111]/10"
                    >
                      <ProductImage primary={product.primaryImage} aspectClass="aspect-[3/4]" />
                    </button>

                    <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                        <p className="mt-1 text-xs text-[#6B6965]">
                          Color: <span className="text-[#111111]">{item.color}</span> · Size:{' '}
                          <span className="text-[#111111]">{item.size}</span>
                        </p>
                        <p className="mt-2 text-xs text-[#6B6965] tabular">
                          ${product.price.toLocaleString()} each
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-6 sm:justify-end">
                        <div className="inline-flex items-center rounded-lg border border-[#111111]/15 bg-[#F5F4F1]">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.size, item.color, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex h-9 w-9 items-center justify-center text-[#111111] hover:bg-[#ECEAE4]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-9 text-center text-sm font-medium tabular">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(item.productId, item.size, item.color, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex h-9 w-9 items-center justify-center text-[#111111] hover:bg-[#ECEAE4]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="w-24 text-right text-base font-medium text-[#111111] tabular">
                          ${(product.price * item.quantity).toLocaleString()}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size, item.color)}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#6B6965] transition-colors hover:text-[#111111]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-[#111111]/10 bg-white p-6 sm:p-8">
              <h2 className="font-dot-matrix text-sm tracking-[0.16em] text-[#111111]">
                ORDER SUMMARY
              </h2>

              {/* Discount Code Box */}
              <div className="mt-6 border-b border-[#111111]/10 pb-6">
                <label htmlFor="promo-code" className="text-xs font-medium text-[#6B6965]">
                  Privilege or Archive Code
                </label>
                {discountCode ? (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[#C85A32]/30 bg-[#C85A32]/8 px-3.5 py-2.5 text-xs">
                    <span className="inline-flex items-center gap-2 font-medium text-[#111111]">
                      <Tag className="h-3.5 w-3.5 text-[#C85A32]" />
                      {discountCode} ({discountLabel})
                    </span>
                    <button
                      type="button"
                      onClick={removeDiscountCode}
                      aria-label="Remove discount code"
                      className="text-[#6B6965] hover:text-[#111111]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCode} className="mt-2 flex gap-2">
                    <input
                      id="promo-code"
                      type="text"
                      value={codeInput}
                      onChange={(e) => setCodeInput(e.target.value)}
                      placeholder="Try KOVA10 or ATELIER20"
                      className="flex-1 rounded-lg border border-[#111111]/15 bg-[#F5F4F1] px-3.5 py-2.5 text-xs text-[#111111] placeholder:text-[#6B6965] focus:border-[#111111] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-[#111111] px-4 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F5F4F1]"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {codeFeedback && !discountCode && (
                  <p className={`mt-2 text-xs ${codeFeedback.ok ? 'text-[#111111]' : 'text-[#C85A32]'}`}>
                    {codeFeedback.message}
                  </p>
                )}
              </div>

              {/* Tabular Totals */}
              <div className="mt-6 space-y-3 text-sm">
                <div className="flex justify-between text-[#6B6965]">
                  <span>Subtotal</span>
                  <span className="tabular">${cartSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#C85A32]">
                    <span>Privilege Discount</span>
                    <span className="tabular">-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6B6965]">
                  <span>Courier Shipping</span>
                  <span className="tabular">{shippingCost === 0 ? 'Complimentary' : `$${shippingCost.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between text-[#6B6965]">
                  <span>Estimated Tax (8%)</span>
                  <span className="tabular">${estimatedTax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t border-[#111111]/10 pt-4 text-base font-semibold text-[#111111]">
                  <span>Total</span>
                  <span className="font-dot-matrix text-xl tabular">${grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <MagneticButton
                type="button"
                onClick={() => navigate({ page: 'checkout' })}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-lg bg-[#111111] py-3.5 px-6 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'All' })}
                className="mt-3 w-full py-2 text-center text-xs font-medium text-[#6B6965] hover:text-[#111111]"
              >
                Continue Exploring Catalog
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
