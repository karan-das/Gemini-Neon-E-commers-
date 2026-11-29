import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { SlidersHorizontal, X } from 'lucide-react';
import { ProductCategory, ProductCollection, SortOption } from '../types';
import { useStore } from '../context/StoreContext';
import { DotDisplay } from '../components/DotDisplay';
import { ProductCard } from '../components/ProductCard';

interface ShopPageProps {
  initialCategory?: ProductCategory | 'All';
  initialCollection?: ProductCollection | 'All';
  initialSort?: SortOption;
}

const CATEGORIES: Array<ProductCategory | 'All'> = ['All', 'Men', 'Women', 'Accessories'];
const COLLECTIONS: Array<ProductCollection | 'All'> = ['All', 'Monolith 26', 'Atelier', 'Kinetic'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'OS'];
const PRICE_RANGES = [
  { id: 'all', label: 'All Prices', min: 0, max: 5000 },
  { id: 'under-400', label: 'Under $400', min: 0, max: 399 },
  { id: '400-700', label: '$400 – $700', min: 400, max: 700 },
  { id: '700-plus', label: '$700+', min: 701, max: 5000 },
];

export const ShopPage: React.FC<ShopPageProps> = ({
  initialCategory = 'All',
  initialCollection = 'All',
  initialSort = 'newest',
}) => {
  const { products } = useStore();
  const [category, setCategory] = useState<ProductCategory | 'All'>(initialCategory);
  const [collection, setCollection] = useState<ProductCollection | 'All'>(initialCollection);
  const [selectedSize, setSelectedSize] = useState<string>('All');
  const [selectedColor, setSelectedColor] = useState<string>('All');
  const [priceRangeId, setPriceRangeId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>(initialSort);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCategory(initialCategory);
    setCollection(initialCollection);
  }, [initialCategory, initialCollection]);

  const uniqueColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) =>
      p.colors.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      })
    );
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === priceRangeId) ?? PRICE_RANGES[0];

    const list = products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (collection !== 'All' && p.collection !== collection) return false;
      if (selectedSize !== 'All' && !p.sizes.includes(selectedSize)) return false;
      if (selectedColor !== 'All' && !p.colors.some((c) => c.name === selectedColor)) return false;
      if (p.price < range.min || p.price > range.max) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'popular') return b.popularity - a.popularity;
      return b.releaseDate.localeCompare(a.releaseDate);
    });
  }, [products, category, collection, selectedSize, selectedColor, priceRangeId, sortBy]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.shop-card-item');
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.5,
          stagger: 0.05,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [category, collection, selectedSize, selectedColor, priceRangeId, sortBy]);

  const hasActiveFilters =
    category !== 'All' ||
    collection !== 'All' ||
    selectedSize !== 'All' ||
    selectedColor !== 'All' ||
    priceRangeId !== 'all';

  const resetFilters = () => {
    setCategory('All');
    setCollection('All');
    setSelectedSize('All');
    setSelectedColor('All');
    setPriceRangeId('all');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      {/* Shop Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-[#111111]/10 pb-8 md:flex-row md:items-end">
        <div>
          <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
            CATALOG · EDITION 2026
          </p>
          <DotDisplay as="h1" variant="led-sm" className="mt-2 text-4xl sm:text-5xl">
            {category === 'All' ? 'SHOP ALL' : category.toUpperCase()}
          </DotDisplay>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[#6B6965] tabular">
            Showing {filteredProducts.length} of {products.length} pieces
          </span>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#111111]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#111111] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Filters</span>
          </button>

          <label className="inline-flex items-center gap-2 text-xs text-[#6B6965]">
            <span className="sr-only">Sort products</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-[#111111]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popular">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </label>
        </div>
      </div>

      {/* Category Quick Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-lg border border-[#111111]/10 bg-[#ECEAE4] p-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#111111] text-[#F5F4F1]'
                  : 'text-[#6B6965] hover:text-[#111111]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C85A32] hover:underline"
          >
            <X className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {/* Main Filter Sidebar + Grid Layout */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Filter Sidebar */}
        <aside
          className={`space-y-8 lg:col-span-3 ${
            mobileFiltersOpen ? 'block rounded-2xl border border-[#111111]/10 bg-white p-6' : 'hidden lg:block'
          }`}
        >
          {/* Collection Filter */}
          <div className="border-b border-[#111111]/10 pb-6">
            <h2 className="font-dot-matrix text-xs tracking-[0.16em] text-[#111111]">COLLECTION</h2>
            <div className="mt-3.5 flex flex-col gap-2">
              {COLLECTIONS.map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setCollection(col)}
                  className={`flex items-center justify-between text-left text-sm transition-colors ${
                    collection === col
                      ? 'font-medium text-[#C85A32]'
                      : 'text-[#6B6965] hover:text-[#111111]'
                  }`}
                >
                  <span>{col === 'All' ? 'All Editions' : col}</span>
                  <span className="font-dot-matrix text-xs tabular">
                    {col === 'All'
                      ? products.length
                      : products.filter((p) => p.collection === col).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Filter */}
          <div className="border-b border-[#111111]/10 pb-6">
            <div className="flex items-center justify-between">
              <h2 className="font-dot-matrix text-xs tracking-[0.16em] text-[#111111]">SIZE</h2>
              {selectedSize !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedSize('All')}
                  className="text-[11px] text-[#6B6965] hover:text-[#111111]"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-3.5 grid grid-cols-3 gap-2">
              {SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(selectedSize === sz ? 'All' : sz)}
                  className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                    selectedSize === sz
                      ? 'border-[#111111] bg-[#111111] text-[#F5F4F1]'
                      : 'border-[#111111]/12 bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color Filter */}
          <div className="border-b border-[#111111]/10 pb-6">
            <div className="flex items-center justify-between">
              <h2 className="font-dot-matrix text-xs tracking-[0.16em] text-[#111111]">COLOR</h2>
              {selectedColor !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedColor('All')}
                  className="text-[11px] text-[#6B6965] hover:text-[#111111]"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {uniqueColors.slice(0, 10).map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setSelectedColor(selectedColor === c.name ? 'All' : c.name)}
                  title={c.name}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                    selectedColor === c.name
                      ? 'border-[#111111] bg-[#111111] text-[#F5F4F1]'
                      : 'border-[#111111]/12 bg-white text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-[#111111]/20 shrink-0"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span className="truncate max-w-[7rem]">{c.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <h2 className="font-dot-matrix text-xs tracking-[0.16em] text-[#111111]">PRICE</h2>
            <div className="mt-3.5 flex flex-col gap-2">
              {PRICE_RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setPriceRangeId(r.id)}
                  className={`text-left text-sm transition-colors ${
                    priceRangeId === r.id
                      ? 'font-medium text-[#C85A32]'
                      : 'text-[#6B6965] hover:text-[#111111]'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#111111]/10 bg-white px-6 py-20 text-center">
              <p className="font-dot-matrix text-xl text-[#111111]">NO MATCHING GARMENTS</p>
              <p className="mt-2 max-w-sm text-sm text-[#6B6965]">
                No pieces match your current combination of filters. Reset filters to view the full 2026 collection.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-lg bg-[#111111] px-6 py-3 text-xs font-medium text-[#F5F4F1] hover:bg-[#C85A32]"
              >
                Show All Garments
              </button>
            </div>
          ) : (
            <div
              ref={gridRef}
              className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3"
            >
              {filteredProducts.map((product) => (
                <div key={product.id} className="shop-card-item">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
