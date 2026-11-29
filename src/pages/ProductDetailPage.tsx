import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Heart,
  Loader2,
  Minus,
  Plus,
  Ruler,
  Send,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DotDisplay, MagneticButton } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  productId: string;
}

const FIT_PROMPTS = [
  'How should I size this for layering over heavy knitwear?',
  'Suggest a complete tonal outfit pairing from KOVA.',
  'Is this suited for cold autumn travel?',
];

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ productId }) => {
  const {
    getProduct,
    products,
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const product = getProduct(productId) ?? products[0];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[Math.min(1, product.sizes.length - 1)] || 'M');
  const [selectedColor, setSelectedColor] = useState(product.colors[0]?.name || 'Obsidian');
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<'details' | 'delivery' | 'stylist'>('details');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Low-latency Gemini 3.1 Flash Lite Atelier Fit & Pairing Advisor state
  const [advisorQuery, setAdvisorQuery] = useState('');
  const [advisorResponse, setAdvisorResponse] = useState('');
  const [advisorLoading, setAdvisorLoading] = useState(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [pairedProductIds, setPairedProductIds] = useState<string[]>([]);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedSize(product.sizes[Math.min(1, product.sizes.length - 1)] || 'M');
    setSelectedColor(product.colors[0]?.name || 'Obsidian');
    setQuantity(1);
    setAdvisorResponse('');
    setAdvisorError(null);
    setPairedProductIds([]);
  }, [product.id]);

  const relatedProducts = useMemo(() => {
    const sameCategory = products.filter(
      (p) => p.id !== product.id && p.category === product.category
    );
    const others = products.filter(
      (p) => p.id !== product.id && p.category !== product.category
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [products, product]);

  const wishlisted = isWishlisted(product.id);
  const currentFrame = product.gallery[activeImageIdx] ?? product.primaryImage;

  const askAtelierAdvisor = async (promptText: string) => {
    const q = promptText.trim();
    if (!q) return;

    setOpenAccordion('stylist');
    setAdvisorLoading(true);
    setAdvisorError(null);
    setAdvisorResponse('');
    setPairedProductIds([]);

    try {
      // Stream low-latency prose via gemini-3.1-flash-lite SSE
      const streamPromise = (async () => {
        const res = await fetch('/api/stylist/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: q, productId: product.id }),
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.error || 'Could not reach Atelier Fit Advisor.');
        }

        const reader = res.body?.getReader();
        if (!reader) throw new Error('Stream unavailable.');

        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            const payload = JSON.parse(line.slice(6));
            if (payload.error) throw new Error(payload.error);
            if (payload.text) {
              setAdvisorResponse((prev) => prev + payload.text);
            }
          }
        }
      })();

      // Fetch paired catalog items concurrently
      const recPromise = fetch('/api/stylist/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q, productId: product.id }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.recommendedIds) {
            setPairedProductIds(
              (data.recommendedIds as string[]).filter((id) => id !== product.id).slice(0, 2)
            );
          }
        })
        .catch(() => {
          // Non-fatal pairing recommendation skip
        });

      await Promise.all([streamPromise, recPromise]);
    } catch (err: unknown) {
      setAdvisorError(err instanceof Error ? err.message : 'Unable to reach Atelier Fit Advisor.');
    } finally {
      setAdvisorLoading(false);
    }
  };

  const pairedProducts = pairedProductIds
    .map((id) => getProduct(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      {/* Breadcrumb Back Action */}
      <div className="mb-8 flex items-center justify-between text-xs text-[#6B6965]">
        <button
          type="button"
          onClick={() => navigate({ page: 'shop', category: product.category })}
          className="inline-flex items-center gap-2 font-medium text-[#111111] transition-colors hover:text-[#C85A32]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {product.category}</span>
        </button>
        <span className="font-dot-matrix tracking-[0.14em]">
          {product.collection} · {product.id.toUpperCase()}
        </span>
      </div>

      {/* Main Split: Sticky Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Product Gallery */}
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24 space-y-4">
            <div className="group overflow-hidden rounded-2xl border border-[#111111]/10 bg-[#ECEAE4]">
              <ProductImage
                primary={currentFrame}
                aspectClass="aspect-[3/4]"
                priority
                className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
            </div>

            {product.gallery.length > 1 && (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {product.gallery.map((frame, idx) => (
                  <button
                    key={frame.label ?? idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`group overflow-hidden rounded-xl border text-left transition-all ${
                      activeImageIdx === idx
                        ? 'border-[#111111] ring-1 ring-[#111111]'
                        : 'border-[#111111]/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ProductImage primary={frame} aspectClass="aspect-[3/4]" />
                    {frame.label && (
                      <p className="bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#111111] truncate">
                        {frame.label}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="text-xs text-[#6B6965]">
              {product.category} <span aria-hidden="true">·</span> {product.collection} <span aria-hidden="true">·</span> In Stock
            </p>

            <h1 className="mt-2 text-3xl font-medium tracking-tight text-[#111111] sm:text-4xl">
              {product.name}
            </h1>

            <p className="mt-3 font-dot-matrix text-2xl text-[#111111] tabular">
              ${product.price.toLocaleString()}
            </p>

            <p className="mt-5 text-sm leading-relaxed text-[#474540]">
              {product.description}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#6B6965]">
              {product.editorialNote}
            </p>

            {/* Color Selection */}
            <div className="mt-8 border-t border-[#111111]/10 pt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-dot-matrix tracking-[0.14em] text-[#6B6965]">COLOR</span>
                <span className="font-medium text-[#111111]">{selectedColor}</span>
              </div>
              <div className="mt-3 flex items-center gap-3">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    aria-label={`Select color ${c.name}`}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
                      selectedColor === c.name
                        ? 'border-[#111111] ring-2 ring-[#C85A32]/30'
                        : 'border-[#111111]/15 hover:border-[#111111]/60'
                    }`}
                  >
                    <span className="h-6 w-6 rounded-full" style={{ backgroundColor: c.hex }} />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-dot-matrix tracking-[0.14em] text-[#6B6965]">SIZE</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 font-medium text-[#111111] underline-offset-4 hover:text-[#C85A32] hover:underline"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-lg border py-2.5 text-xs font-medium transition-colors ${
                      selectedSize === size
                        ? 'border-[#111111] bg-[#111111] text-[#F5F4F1]'
                        : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-[#6B6965]">{product.fit}</p>
            </div>

            {/* Quantity & Primary Purchase CTA */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-lg border border-[#111111]/15 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-10 items-center justify-center text-[#111111] hover:bg-[#ECEAE4]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-medium tabular">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-full w-10 items-center justify-center text-[#111111] hover:bg-[#ECEAE4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <MagneticButton
                type="button"
                onClick={() => addToCart(product.id, selectedSize, selectedColor, quantity, true)}
                className="flex-1 h-12 rounded-lg bg-[#111111] px-6 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32] whitespace-nowrap"
              >
                Add to Bag — ${(product.price * quantity).toLocaleString()}
              </MagneticButton>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
                className={`flex h-12 w-12 items-center justify-center rounded-lg border transition-colors ${
                  wishlisted
                    ? 'border-[#C85A32] bg-[#C85A32] text-white'
                    : 'border-[#111111]/15 bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                <Heart className="h-4 w-4" fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Trust Micro-Row */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#6B6965]">
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-[#111111]" />
                Free courier over $250
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
                30-day complimentary returns
              </span>
            </div>

            {/* Expandable Specification & Atelier Styling Accordions */}
            <div className="mt-8 divide-y divide-[#111111]/10 border-y border-[#111111]/10">
              {/* Material & Care */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'details' ? 'delivery' : 'details')}
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="font-dot-matrix text-xs tracking-[0.14em] text-[#111111]">
                    MATERIAL & CONSTRUCTION
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#6B6965] transition-transform ${
                      openAccordion === 'details' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'details' && (
                  <div className="pb-5 text-xs leading-relaxed text-[#474540] space-y-2.5">
                    <p>
                      <strong className="text-[#111111]">Fabric:</strong> {product.material}
                    </p>
                    <p>
                      <strong className="text-[#111111]">Provenance:</strong> {product.origin}
                    </p>
                    <ul className="list-disc pl-4 space-y-1 text-[#6B6965]">
                      {product.care.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Delivery & Returns */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'delivery' ? 'details' : 'delivery')}
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="font-dot-matrix text-xs tracking-[0.14em] text-[#111111]">
                    DELIVERY & ATELIER RETURNS
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#6B6965] transition-transform ${
                      openAccordion === 'delivery' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'delivery' && (
                  <div className="pb-5 text-xs leading-relaxed text-[#6B6965] space-y-2">
                    <p>{product.deliveryNote}</p>
                    <p>
                      Standard Courier (3–5 business days): Complimentary over $250 ($15 otherwise). Express Air (1–2 business days): $25.
                    </p>
                  </div>
                )}
              </div>

              {/* Low-Latency Atelier Fit & Pairing Advisor (Gemini 3.1 Flash Lite) */}
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion(openAccordion === 'stylist' ? 'details' : 'stylist')}
                  className="flex w-full items-center justify-between py-4 text-left"
                >
                  <span className="font-dot-matrix text-xs tracking-[0.14em] text-[#C85A32]">
                    ATELIER FIT & PAIRING ADVISOR
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 text-[#6B6965] transition-transform ${
                      openAccordion === 'stylist' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'stylist' && (
                  <div className="pb-5 space-y-3">
                    <p className="text-xs text-[#6B6965]">
                      Ask a direct question about sizing, fabric layering, or outfit pairing for this piece.
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {FIT_PROMPTS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => {
                            setAdvisorQuery(p);
                            askAtelierAdvisor(p);
                          }}
                          className="rounded-md border border-[#111111]/12 bg-white px-2.5 py-1 text-[11px] text-[#111111] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
                        >
                          {p}
                        </button>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        askAtelierAdvisor(advisorQuery);
                      }}
                      className="flex gap-2"
                    >
                      <input
                        type="text"
                        value={advisorQuery}
                        onChange={(e) => setAdvisorQuery(e.target.value)}
                        placeholder="e.g., Best size for 180cm with relaxed layering?"
                        className="flex-1 rounded-lg border border-[#111111]/15 bg-white px-3 py-2 text-xs text-[#111111] placeholder:text-[#6B6965] focus:border-[#111111] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={advisorLoading || !advisorQuery.trim()}
                        aria-label="Ask Atelier Advisor"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#111111] text-[#F5F4F1] transition-colors hover:bg-[#C85A32] disabled:opacity-45"
                      >
                        {advisorLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Send className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </form>

                    {advisorError && (
                      <p className="text-xs text-[#A94824]">{advisorError}</p>
                    )}

                    {(advisorResponse || advisorLoading) && (
                      <div className="rounded-xl border border-[#111111]/10 bg-white p-4">
                        <p className="text-xs leading-relaxed text-[#111111]">
                          {advisorResponse || 'Preparing atelier note...'}
                        </p>
                        {pairedProducts.length > 0 && (
                          <div className="mt-3.5 grid grid-cols-1 gap-2 border-t border-[#111111]/8 pt-3 sm:grid-cols-2">
                            {pairedProducts.map((pair) => (
                              <button
                                key={pair.id}
                                type="button"
                                onClick={() => navigate({ page: 'product', productId: pair.id })}
                                className="flex items-center gap-2.5 rounded-lg border border-[#111111]/10 bg-[#F5F4F1] p-2 text-left transition-colors hover:border-[#111111]"
                              >
                                <div className="w-10 shrink-0 overflow-hidden rounded">
                                  <ProductImage primary={pair.primaryImage} aspectClass="aspect-[3/4]" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-[11px] font-medium text-[#111111]">
                                    {pair.name}
                                  </p>
                                  <p className="text-[11px] text-[#6B6965] tabular">
                                    ${pair.price}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      <section className="mt-24 border-t border-[#111111]/10 pt-14">
        <div className="flex items-end justify-between">
          <div>
            <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#6B6965]">
              COMPLEMENTARY PIECES
            </p>
            <DotDisplay as="h2" variant="gothic" className="mt-2 text-2xl sm:text-3xl">
              RELATED GARMENTS
            </DotDisplay>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {relatedProducts.map((rel) => (
            <ProductCard key={rel.id} product={rel} />
          ))}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="KOVA Size Guide"
          onClick={() => setSizeGuideOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-[#111111]/12 bg-[#F5F4F1] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#111111]/10 pb-4">
              <h3 className="font-dot-matrix text-lg tracking-[0.14em] text-[#111111]">
                ARCHITECTURAL SIZE MATRIX (CM)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#111111]/8"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs tabular">
                <thead>
                  <tr className="border-b border-[#111111]/12 text-[#6B6965]">
                    <th className="py-2.5 pr-4 font-medium">Size</th>
                    <th className="py-2.5 px-3 font-medium">Chest</th>
                    <th className="py-2.5 px-3 font-medium">Waist</th>
                    <th className="py-2.5 px-3 font-medium">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#111111]/8 text-[#111111]">
                  {[
                    ['XS', '86–90', '70–74', '43'],
                    ['S', '91–95', '75–79', '45'],
                    ['M', '96–101', '80–85', '47'],
                    ['L', '102–107', '86–91', '49'],
                    ['XL', '108–114', '92–98', '51'],
                  ].map(([sz, chest, waist, shoulder]) => (
                    <tr key={sz}>
                      <td className="py-2.5 pr-4 font-medium">{sz}</td>
                      <td className="py-2.5 px-3">{chest}</td>
                      <td className="py-2.5 px-3">{waist}</td>
                      <td className="py-2.5 px-3">{shoulder}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs text-[#6B6965]">
              Outerwear is proportioned for layering over mid-weight merino knitwear. For a closer architectural line, select one size down.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
