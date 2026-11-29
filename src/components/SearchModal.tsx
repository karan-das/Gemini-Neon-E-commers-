import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Loader2, Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductImage } from './ProductImage';

interface ConciergeResult {
  advice: string;
  fitNote: string;
  recommendedIds: string[];
}

const SUGGESTED_QUERIES = [
  'Minimal winter coat for layering over knitwear',
  'Architectural gallery opening outfit under $1000',
  'Travel-ready crease-resistant pieces',
  'Cashmere and leather accessories pairing',
];

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, products, getProduct, navigate } = useStore();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [concierge, setConcierge] = useState<ConciergeResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
    } else {
      setError(null);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const matchedProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.colors.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [query, products]);

  const askConcierge = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/stylist/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not reach Atelier styling service.');
      }
      setConcierge(data as ConciergeResult);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to fetch styling guidance.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length > 2) {
      askConcierge(query);
    }
  };

  if (!searchOpen) return null;

  const recommendedProducts = (concierge?.recommendedIds ?? [])
    .map((id) => getProduct(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#111111]/45 p-4 pt-12 sm:pt-20 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search KOVA catalog"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border border-[#111111]/12 bg-[#F5F4F1] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#111111]/10 px-5 py-4 bg-white">
          <Search className="h-5 w-5 text-[#6B6965] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search garments, fabrics, or ask Atelier Concierge for a look..."
            className="flex-1 bg-transparent text-sm sm:text-base text-[#111111] placeholder:text-[#6B6965] focus:outline-none"
          />
          {query.trim().length > 2 && (
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-[#111111] px-3.5 py-2 text-xs font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {loading ? 'Styling...' : 'Ask Stylist'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#6B6965] hover:bg-[#111111]/6 hover:text-[#111111]"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="max-h-[70vh] overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Quick Atelier Prompts */}
          <div>
            <p className="font-dot-matrix text-[11px] tracking-[0.14em] text-[#6B6965]">
              INSTANT ATELIER STYLING
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {SUGGESTED_QUERIES.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setQuery(prompt);
                    askConcierge(prompt);
                  }}
                  className="rounded-lg border border-[#111111]/12 bg-white px-3 py-1.5 text-xs text-[#111111] transition-colors hover:border-[#C85A32] hover:text-[#C85A32]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Low-Latency Gemini 3.1 Flash Lite Response */}
          {loading && (
            <div className="flex items-center gap-3 rounded-xl border border-[#111111]/10 bg-white p-4 text-sm text-[#6B6965]">
              <Loader2 className="h-4 w-4 animate-spin text-[#C85A32]" />
              <span>Composing styling recommendation...</span>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-[#C85A32]/30 bg-[#C85A32]/8 p-4 text-xs text-[#A94824]">
              {error}
            </div>
          )}

          {concierge && !loading && (
            <div className="rounded-xl border border-[#111111]/12 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="font-dot-matrix text-xs tracking-[0.14em] text-[#C85A32]">
                  ATELIER CURATION
                </span>
                <button
                  type="button"
                  onClick={() => setConcierge(null)}
                  className="text-xs text-[#6B6965] hover:text-[#111111]"
                >
                  Clear
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#111111]">{concierge.advice}</p>
              {concierge.fitNote && (
                <p className="mt-2 text-xs text-[#6B6965]">
                  <strong className="font-medium text-[#111111]">Fit Note:</strong> {concierge.fitNote}
                </p>
              )}

              {recommendedProducts.length > 0 && (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {recommendedProducts.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate({ page: 'product', productId: p.id })}
                      className="group flex items-center gap-3 rounded-lg border border-[#111111]/10 bg-[#F5F4F1] p-2 text-left transition-colors hover:border-[#111111]"
                    >
                      <div className="w-12 shrink-0 overflow-hidden rounded">
                        <ProductImage primary={p.primaryImage} aspectClass="aspect-[3/4]" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#111111] group-hover:text-[#C85A32]">
                          {p.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#6B6965] tabular">${p.price}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Direct Catalog Matches */}
          <div>
            <div className="flex items-center justify-between">
              <p className="font-dot-matrix text-[11px] tracking-[0.14em] text-[#6B6965]">
                {query.trim() ? `CATALOG MATCHES (${matchedProducts.length})` : 'FEATURED PIECES'}
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop', category: 'All' })}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#111111] hover:text-[#C85A32]"
              >
                <span>Browse All</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {matchedProducts.length === 0 ? (
              <p className="mt-4 text-sm text-[#6B6965]">
                No direct title match for "{query}". Press <strong>Ask Stylist</strong> above for curated outfit matches.
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {matchedProducts.slice(0, 4).map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => navigate({ page: 'product', productId: product.id })}
                    className="group text-left"
                  >
                    <div className="overflow-hidden rounded-lg border border-[#111111]/8">
                      <ProductImage primary={product.primaryImage} aspectClass="aspect-[3/4]" />
                    </div>
                    <p className="mt-2 truncate text-xs font-medium text-[#111111] group-hover:text-[#C85A32]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#6B6965] tabular">${product.price.toLocaleString()}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
