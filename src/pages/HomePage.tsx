import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_ASSETS, TESTIMONIALS } from '../data/products';
import { DotDisplay, MagneticButton } from '../components/DotDisplay';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

gsap.registerPlugin(ScrollTrigger);

type ShowcaseTab = 'featured' | 'new' | 'bestsellers';

export const HomePage: React.FC = () => {
  const { products, navigate, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);

  const showcaseProducts = useMemo(() => {
    if (activeTab === 'new') return products.filter((p) => p.isNew).slice(0, 6);
    if (activeTab === 'bestsellers') return products.filter((p) => p.isBestSeller).slice(0, 6);
    return products.filter((p) => p.isFeatured).slice(0, 6);
  }, [activeTab, products]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      // Hero text entrance
      gsap.from('.hero-reveal', {
        y: 28,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Subtle hero parallax
      if (heroImgRef.current) {
        gsap.to(heroImgRef.current, {
          yPercent: 9,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero-section',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Scroll-triggered section reveals
      gsap.utils.toArray<HTMLElement>('.scroll-reveal').forEach((section) => {
        gsap.from(section, {
          y: 30,
          opacity: 0,
          duration: 0.75,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 86%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setNewsletterDone(true);
    setNewsletterEmail('');
    showToast('Joined KOVA Private Edition Dispatch');
  };

  return (
    <div ref={rootRef} className="bg-[#F5F4F1]">
      {/* 1. EDITORIAL HERO SECTION WITH CIRCULAR LED DOT-MATRIX TYPOGRAPHY */}
      <section className="hero-section relative mx-auto max-w-[1440px] px-4 pt-6 pb-16 sm:px-6 lg:px-10 lg:pt-8 lg:pb-24">
        <div className="relative overflow-hidden rounded-2xl border border-[#111111]/10 bg-[#ECEAE4]">
          {/* Wide Campaign Photography with Subtle Parallax */}
          <div className="relative h-[74vh] min-h-[540px] max-h-[820px] w-full overflow-hidden">
            <img
              ref={heroImgRef}
              src={EDITORIAL_ASSETS.heroCampaign}
              alt="KOVA 2026 Monolith Campaign — Charcoal Funnel Wool Coat and Bone Belted Cashmere Coat"
              referrerPolicy="no-referrer"
              className="h-[112%] w-full object-cover object-[72%_28%] sm:object-[64%_25%] will-change-transform"
            />
            {/* Measured left-to-right architectural scrim for crisp contrast */}
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#F5F4F1]/96 via-[#F5F4F1]/72 to-transparent sm:from-[#F5F4F1]/92 sm:via-[#F5F4F1]/55 sm:to-transparent"
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#F5F4F1]/80 via-transparent to-transparent sm:hidden"
              aria-hidden="true"
            />

            {/* Foreground Editorial Layout */}
            <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
              {/* Top Index Line */}
              <div className="hero-reveal flex items-center justify-between text-xs text-[#6B6965]">
                <span className="font-dot-matrix tracking-[0.18em] text-[#111111]">
                  EDITION 04 · AUTUMN / WINTER
                </span>
                <span className="hidden sm:inline font-dot-matrix tracking-[0.18em] text-[#111111]">
                  ANTWERP · TOKYO
                </span>
              </div>

              {/* Central Circular LED Dot-Matrix Headline */}
              <div className="max-w-xl">
                <div className="hero-reveal flex items-baseline gap-4">
                  <DotDisplay
                    as="span"
                    variant="gothic"
                    tone="accent"
                    className="text-lg sm:text-xl tracking-[0.2em]"
                  >
                    2026
                  </DotDisplay>
                  <span className="h-[1px] w-12 bg-[#111111]/25" aria-hidden="true" />
                  <span className="text-xs font-medium text-[#6B6965]">
                    Monolith Tailoring & Technical Wool
                  </span>
                </div>

                <DotDisplay
                  as="h1"
                  variant="led"
                  tone="dark"
                  className="hero-reveal mt-3 text-[clamp(2.85rem,6.5vw,5.4rem)]"
                >
                  NEW COLLECTION
                </DotDisplay>

                <p className="hero-reveal mt-5 max-w-md text-sm sm:text-base leading-relaxed text-[#383633]">
                  Architectural silhouettes crafted from 620gsm Italian double-faced wool, Kojima gabardine, and Japanese 3-layer technical cotton.
                </p>

                <div className="hero-reveal mt-8 flex flex-wrap items-center gap-4">
                  <MagneticButton
                    type="button"
                    onClick={() => navigate({ page: 'shop', category: 'All', collection: 'All' })}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#111111] px-7 py-3.5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32] whitespace-nowrap"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="h-4 w-4" />
                  </MagneticButton>

                  <button
                    type="button"
                    onClick={() => navigate({ page: 'collections' })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#111111]/20 bg-[#F5F4F1]/80 px-6 py-3.5 text-sm font-medium text-[#111111] backdrop-blur-sm transition-colors hover:border-[#111111] hover:bg-white whitespace-nowrap"
                  >
                    <span>View Lookbook</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Quiet Editorial Strip */}
              <div className="hero-reveal flex items-end justify-between border-t border-[#111111]/12 pt-4 text-xs text-[#6B6965]">
                <span>12 Architectural Pieces · Numbered Small Runs</span>
                <button
                  type="button"
                  onClick={() => navigate({ page: 'product', productId: 'kv-06' })}
                  className="hidden sm:inline-flex items-center gap-1.5 font-medium text-[#111111] transition-colors hover:text-[#C85A32]"
                >
                  <span>Featured: Belted Bone Cashmere-Wool Coat</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CURATED COLLECTION SHOWCASE (FEATURED / NEW ARRIVALS / BEST SELLERS) */}
      <section className="scroll-reveal mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex flex-col justify-between gap-6 border-b border-[#111111]/10 pb-6 md:flex-row md:items-end">
          <div>
            <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
              01 · CURATED SELECTION
            </p>
            <DotDisplay
              as="h2"
              variant="led-sm"
              tone="dark"
              className="mt-2 text-3xl sm:text-4xl lg:text-[2.75rem]"
            >
              DISCOVER STYLE
            </DotDisplay>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Functional Segmented Filter Tabs */}
            <div
              role="tablist"
              aria-label="Collection view"
              className="inline-flex items-center rounded-lg border border-[#111111]/10 bg-[#ECEAE4] p-1"
            >
              {[
                { id: 'featured' as const, label: 'Featured' },
                { id: 'new' as const, label: 'New Arrivals' },
                { id: 'bestsellers' as const, label: 'Best Sellers' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-md px-3.5 py-2 text-xs font-medium transition-all whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'bg-[#111111] text-[#F5F4F1]'
                      : 'text-[#6B6965] hover:text-[#111111]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigate({ page: 'shop', category: 'All' })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] transition-colors hover:text-[#C85A32] whitespace-nowrap"
            >
              <span>Shop All 12</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 3. CATEGORY SECTIONS: MEN, WOMEN, ACCESSORIES */}
      <section className="scroll-reveal mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <div className="flex items-end justify-between border-b border-[#111111]/10 pb-6">
          <div>
            <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#6B6965]">
              02 · DEPARTMENTS
            </p>
            <DotDisplay as="h2" variant="gothic" className="mt-2 text-3xl sm:text-4xl">
              THREE DISCIPLINES
            </DotDisplay>
          </div>
          <span className="hidden sm:inline font-dot-matrix text-sm text-[#6B6965]">
            MEN · WOMEN · OBJECTS
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {[
            {
              category: 'Men' as const,
              number: '01',
              title: 'MEN',
              subtitle: 'Double-faced wool coats, brushed flannel tailoring, fine merino layers.',
              image: {
                src: EDITORIAL_ASSETS.mensCoat,
                alt: 'KOVA Menswear Collection',
                objectPosition: '50% 18%',
              },
            },
            {
              category: 'Women' as const,
              number: '02',
              title: 'WOMEN',
              subtitle: 'Sculpted gabardine trenches, 5-gauge terracotta knits, kinetic outerwear.',
              image: {
                src: EDITORIAL_ASSETS.womensTrench,
                alt: 'KOVA Womenswear Collection',
                objectPosition: '50% 16%',
              },
            },
            {
              category: 'Accessories' as const,
              number: '03',
              title: 'ACCESSORIES',
              subtitle: 'Florentine matte calfskin vessels, Sabae titanium frames, Scottish cashmere.',
              image: {
                src: EDITORIAL_ASSETS.accessoriesLeather,
                alt: 'KOVA Accessories Collection',
                objectPosition: '50% 48%',
              },
            },
          ].map((dept) => (
            <button
              key={dept.category}
              type="button"
              onClick={() => navigate({ page: 'shop', category: dept.category })}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#111111]/10 bg-[#ECEAE4] text-left focus-visible:outline-2 focus-visible:outline-[#C85A32]"
            >
              <div className="relative w-full overflow-hidden">
                <ProductImage
                  primary={dept.image}
                  aspectClass="aspect-[3/4]"
                  className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#111111]/82 via-[#111111]/20 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7 text-[#F5F4F1]">
                  <span className="font-dot-matrix text-xs tracking-[0.2em] text-[#F5F4F1]/75">
                    {dept.number} / DEPARTMENT
                  </span>
                  <div className="mt-1.5 flex items-center justify-between">
                    <DotDisplay as="h3" variant="led-sm" tone="light" className="text-3xl sm:text-4xl">
                      {dept.title}
                    </DotDisplay>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5F4F1]/30 transition-all duration-300 group-hover:border-[#C85A32] group-hover:bg-[#C85A32]">
                      <ArrowUpRight className="h-4 w-4 text-[#F5F4F1]" />
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#E3E0D9]/90 max-w-xs">
                    {dept.subtitle}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. BRAND STORY & ATTRIBUTABLE TESTIMONIALS (CLAIM-TO-PROOF ADJACENCY) */}
      <section className="scroll-reveal mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          {/* Editorial Narrative Column */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#111111]/10 bg-white p-8 sm:p-10 lg:col-span-6 lg:p-14">
            <div>
              <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
                03 · ARCHITECTURAL PHILOSOPHY
              </p>
              <DotDisplay
                as="h2"
                variant="led-sm"
                tone="dark"
                className="mt-3 text-3xl sm:text-4xl lg:text-[2.6rem]"
              >
                FORM WITHOUT EXCESS
              </DotDisplay>

              <p className="mt-6 text-base leading-relaxed text-[#474540]">
                Founded between Antwerp and Tokyo, KOVA approaches clothing as wearable architecture. Every pattern begins with textile mass—pairing dense Biella double-faced wool and matte Japanese technical cotton with concealed closures and clean geometric drape.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-[#111111]/10 pt-6">
                <div>
                  <span className="font-dot-matrix text-2xl sm:text-3xl text-[#111111] tabular">620</span>
                  <p className="mt-1 text-xs text-[#6B6965]">gsm Virgin Wool</p>
                </div>
                <div>
                  <span className="font-dot-matrix text-2xl sm:text-3xl text-[#111111] tabular">100%</span>
                  <p className="mt-1 text-xs text-[#6B6965]">Traceable Mills</p>
                </div>
                <div>
                  <span className="font-dot-matrix text-2xl sm:text-3xl text-[#C85A32] tabular">300</span>
                  <p className="mt-1 text-xs text-[#6B6965]">Pieces Per Run</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'about' })}
                className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] transition-colors hover:text-[#C85A32]"
              >
                <span>Read Our Studio Story</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Editorial Media Plate */}
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[#111111]/10">
              <ProductImage
                primary={{
                  src: EDITORIAL_ASSETS.terracottaKnit,
                  alt: 'Heavy Ribbed Merino Knitwear in Burnt Terracotta',
                  objectPosition: '50% 18%',
                }}
                aspectClass="aspect-[3/4] h-full"
              />
            </div>
            <div className="overflow-hidden rounded-2xl border border-[#111111]/10">
              <ProductImage
                primary={{
                  src: EDITORIAL_ASSETS.technicalJacket,
                  alt: 'Kinetic Cropped Technical Shell in Ash Stone',
                  objectPosition: '50% 18%',
                }}
                aspectClass="aspect-[3/4] h-full"
              />
            </div>
          </div>
        </div>

        {/* Attributable Client Perspectives */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.author}
              className="flex flex-col justify-between rounded-2xl border border-[#111111]/10 bg-[#ECEAE4]/65 p-7"
            >
              <blockquote className="text-sm leading-relaxed text-[#262523]">
                “{t.quote}”
              </blockquote>
              <figcaption className="mt-6 border-t border-[#111111]/10 pt-4">
                <p className="text-sm font-medium text-[#111111]">{t.author}</p>
                <p className="mt-0.5 text-xs text-[#6B6965]">
                  {t.role} · {t.city}
                </p>
                <p className="mt-1.5 font-dot-matrix text-[11px] tracking-[0.12em] text-[#C85A32]">
                  {t.item}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* 5. NEWSLETTER SUBSCRIPTION BAND */}
      <section className="scroll-reveal mx-auto max-w-[1440px] px-4 pt-6 pb-20 sm:px-6 lg:px-10 lg:pb-28">
        <div className="rounded-2xl border border-[#111111]/10 bg-[#ECEAE4] px-6 py-12 sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:py-16">
          <div className="max-w-xl">
            <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
              PRIVATE ARCHIVE ACCESS
            </p>
            <DotDisplay as="h2" variant="gothic" className="mt-2 text-2xl sm:text-3xl">
              RECEIVE EARLY COLLECTION DISPATCHES
            </DotDisplay>
            <p className="mt-3 text-sm leading-relaxed text-[#6B6965]">
              Receive invitations to seasonal Antwerp and Tokyo showroom previews, numbered textile drops, and complimentary first-order privilege code <span className="font-medium text-[#111111]">KOVA10</span>.
            </p>
          </div>

          <div className="mt-8 w-full max-w-md lg:mt-0">
            {newsletterDone ? (
              <div className="flex items-center gap-3 rounded-xl border border-[#111111]/12 bg-white px-5 py-4 text-sm text-[#111111]">
                <Check className="h-5 w-5 text-[#C85A32] shrink-0" />
                <span>You are registered. Use code <strong>KOVA10</strong> at checkout for 10% off.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="name@domain.com"
                  aria-label="Email address for private releases"
                  className="flex-1 rounded-lg border border-[#111111]/15 bg-white px-4 py-3.5 text-sm text-[#111111] placeholder:text-[#6B6965] focus:border-[#111111] focus:outline-none"
                />
                <MagneticButton
                  type="submit"
                  className="rounded-lg bg-[#111111] px-6 py-3.5 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32] whitespace-nowrap"
                >
                  Subscribe
                </MagneticButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
