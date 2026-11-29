import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ATELIER_LOCATIONS, EDITORIAL_ASSETS } from '../data/products';
import { DotDisplay } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';

const TIMELINE = [
  {
    year: '2021',
    title: 'Antwerp Pattern Studio',
    detail: 'Founded as an independent tailoring lab researching unlined double-faced wool construction.',
  },
  {
    year: '2023',
    title: 'Kojima & Sabae Mill Partnerships',
    detail: 'Established exclusive production runs for water-repellent Japanese gabardine and machined beta-titanium eyewear.',
  },
  {
    year: '2024',
    title: 'Aoyama Gallery Opening',
    detail: 'Opened our Tokyo spatial gallery designed in poured travertine and brushed architectural aluminum.',
  },
  {
    year: '2026',
    title: 'Monolith 26 Edition',
    detail: 'Launched our unified architectural wardrobe system spanning 12 numbered core silhouettes.',
  },
];

export const AboutPage: React.FC = () => {
  const { navigate } = useStore();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      {/* Editorial Hero */}
      <div className="grid grid-cols-1 items-end gap-8 border-b border-[#111111]/10 pb-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
            HOUSE CHRONICLE · ANTWERP / TOKYO
          </p>
          <DotDisplay as="h1" variant="led" className="mt-3 text-4xl sm:text-6xl">
            ARCHITECTURAL DRESS
          </DotDisplay>
        </div>
        <div className="lg:col-span-5">
          <p className="text-sm sm:text-base leading-relaxed text-[#474540]">
            KOVA designs quiet, structural clothing built from dense natural textiles and Japanese technical membranes. We release disciplined, small-batch editions engineered to age over decades rather than weeks.
          </p>
        </div>
      </div>

      {/* Wide Campaign Plate */}
      <div className="mt-10 overflow-hidden rounded-2xl border border-[#111111]/10">
        <ProductImage
          primary={{
            src: EDITORIAL_ASSETS.heroCampaign,
            alt: 'KOVA Antwerp architectural travertine gallery',
            objectPosition: '50% 42%',
          }}
          aspectClass="aspect-[16/9] max-h-[560px]"
          priority
        />
      </div>

      {/* Three Craftsmanship Pillars */}
      <section className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            index: '01',
            title: 'TEXTILE MASS',
            body: 'We begin with material weight and recovery—selecting 620gsm Biella double-faced wool, 5-gauge whole-garment merino, and 3-layer breathable Japanese cotton.',
          },
          {
            index: '02',
            title: 'CONCEALED PRECISION',
            body: 'Hidden magnetic plackets, horn buttons recessed into clean seams, and zero visible external logos allow silhouette and proportion to remain uninterrupted.',
          },
          {
            index: '03',
            title: 'NUMBERED EDITIONS',
            body: 'Every garment is produced in capped runs of 300 pieces per colorway to eliminate overproduction while preserving atelier-level seam finishing.',
          },
        ].map((pillar) => (
          <div
            key={pillar.index}
            className="rounded-2xl border border-[#111111]/10 bg-white p-8"
          >
            <span className="font-dot-matrix text-lg text-[#C85A32]">{pillar.index}</span>
            <DotDisplay as="h2" variant="gothic" className="mt-3 text-xl">
              {pillar.title}
            </DotDisplay>
            <p className="mt-3 text-sm leading-relaxed text-[#6B6965]">{pillar.body}</p>
          </div>
        ))}
      </section>

      {/* Studio Timeline */}
      <section className="mt-20 border-t border-[#111111]/10 pt-14">
        <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#6B6965]">MILESTONES</p>
        <DotDisplay as="h2" variant="led-sm" className="mt-2 text-3xl sm:text-4xl">
          2021 — 2026
        </DotDisplay>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TIMELINE.map((step) => (
            <div
              key={step.year}
              className="rounded-2xl border border-[#111111]/10 bg-[#ECEAE4]/65 p-6"
            >
              <span className="font-dot-matrix text-2xl text-[#111111] tabular">{step.year}</span>
              <h3 className="mt-3 text-base font-medium text-[#111111]">{step.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#6B6965]">{step.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Global Ateliers */}
      <section className="mt-20 border-t border-[#111111]/10 pt-14">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">PHYSICAL SPACES</p>
            <DotDisplay as="h2" variant="gothic" className="mt-2 text-3xl">
              OUR ATELIERS
            </DotDisplay>
          </div>
          <button
            type="button"
            onClick={() => navigate({ page: 'shop', category: 'All' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#111111] hover:text-[#C85A32]"
          >
            <span>Explore the 2026 Collection</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ATELIER_LOCATIONS.map((loc) => (
            <div key={loc.city} className="rounded-2xl border border-[#111111]/10 bg-white p-7">
              <p className="font-dot-matrix text-xl text-[#111111]">{loc.city.toUpperCase()}</p>
              <p className="mt-1 text-xs text-[#C85A32]">{loc.role}</p>
              <p className="mt-4 text-sm text-[#474540]">{loc.address}</p>
              <p className="mt-2 text-xs text-[#6B6965]">{loc.hours}</p>
              <p className="mt-1 text-xs text-[#6B6965] tabular">{loc.phone}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
