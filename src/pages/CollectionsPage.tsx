import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { EDITORIAL_ASSETS } from '../data/products';
import { ProductCollection } from '../types';
import { DotDisplay } from '../components/DotDisplay';
import { ProductImage } from '../components/ProductImage';

const EDITION_CARDS: Array<{
  id: ProductCollection;
  number: string;
  headline: string;
  subtitle: string;
  materials: string;
  image: { src: string; alt: string; objectPosition: string };
}> = [
  {
    id: 'Monolith 26',
    number: '01',
    headline: 'MONOLITH 26',
    subtitle:
      'Sculptural cold-weather outerwear and heavy 5-gauge merino knitwear anchored by Obsidian, Bone Ivory, and Burnt Terracotta.',
    materials: '620gsm Biella Virgin Wool · Inner Mongolian Cashmere · RWS Merino',
    image: {
      src: EDITORIAL_ASSETS.heroCampaign,
      alt: 'Monolith 26 Editorial Lookbook',
      objectPosition: '76% 35%',
    },
  },
  {
    id: 'Atelier',
    number: '02',
    headline: 'ATELIER',
    subtitle:
      'Refined everyday tailoring cut from water-repellent Kojima cotton gabardine, Kyoto knife-pleated crepe, and Florentine matte calfskin.',
    materials: 'Kojima Gabardine · Triacetate Crepe · Full-Grain Vegetable Calfskin',
    image: {
      src: EDITORIAL_ASSETS.womensTrench,
      alt: 'Atelier Collection Editorial',
      objectPosition: '50% 20%',
    },
  },
  {
    id: 'Kinetic',
    number: '03',
    headline: 'KINETIC',
    subtitle:
      'Futuristic technical precision for movement—matte 3-layer breathable cotton membranes paired with 19-gram machined Sabae titanium eyewear.',
    materials: '3-Layer Technical Cotton-Nylon · Brushed Beta-Titanium',
    image: {
      src: EDITORIAL_ASSETS.technicalJacket,
      alt: 'Kinetic Collection Editorial',
      objectPosition: '50% 20%',
    },
  },
];

export const CollectionsPage: React.FC = () => {
  const { navigate, products } = useStore();

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <div className="border-b border-[#111111]/10 pb-8">
        <p className="font-dot-matrix text-xs tracking-[0.18em] text-[#C85A32]">
          LOOKBOOK ARCHIVE · 2026
        </p>
        <DotDisplay as="h1" variant="led" className="mt-2 text-4xl sm:text-6xl">
          COLLECTIONS
        </DotDisplay>
        <p className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-[#6B6965]">
          Three disciplined editions developed in small batches across our European and Japanese partner mills.
        </p>
      </div>

      <div className="mt-12 space-y-12">
        {EDITION_CARDS.map((edition, idx) => {
          const count = products.filter((p) => p.collection === edition.id).length;
          return (
            <article
              key={edition.id}
              className="grid grid-cols-1 items-stretch overflow-hidden rounded-2xl border border-[#111111]/10 bg-white lg:grid-cols-12"
            >
              <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <ProductImage
                  primary={edition.image}
                  aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full min-h-[340px]"
                />
              </div>

              <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-5 lg:p-12">
                <div>
                  <div className="flex items-center justify-between text-xs text-[#6B6965]">
                    <span className="font-dot-matrix tracking-[0.18em] text-[#C85A32]">
                      EDITION {edition.number}
                    </span>
                    <span className="tabular">{count} Pieces</span>
                  </div>

                  <DotDisplay as="h2" variant="led-sm" className="mt-4 text-3xl sm:text-4xl">
                    {edition.headline}
                  </DotDisplay>

                  <p className="mt-5 text-sm sm:text-base leading-relaxed text-[#474540]">
                    {edition.subtitle}
                  </p>

                  <div className="mt-7 border-t border-[#111111]/10 pt-5">
                    <p className="font-dot-matrix text-[11px] tracking-[0.16em] text-[#6B6965]">
                      TEXTILE SPECIFICATION
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#111111]">
                      {edition.materials}
                    </p>
                  </div>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'shop', category: 'All', collection: edition.id })}
                    className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3 text-sm font-medium text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
                  >
                    <span>Explore {edition.id}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
