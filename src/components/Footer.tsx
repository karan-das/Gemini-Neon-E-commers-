import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DotDisplay } from './DotDisplay';

export const Footer: React.FC = () => {
  const { navigate, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) return;
    setSubscribed(true);
    setEmail('');
    showToast('Subscribed to KOVA Private Releases');
  };

  return (
    <footer className="border-t border-[#111111]/10 bg-[#111111] text-[#F5F4F1]">
      <div className="mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <DotDisplay as="div" variant="led-sm" tone="light" className="text-4xl sm:text-5xl">
              KOVA
            </DotDisplay>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#A8A59E]">
              Architectural garments engineered in small editions across Antwerp, Tokyo, and Biella. Designed for permanence beyond seasonal noise.
            </p>

            {/* Compact Footer Dispatch Form */}
            <form onSubmit={handleSubscribe} className="mt-7 max-w-sm">
              <label htmlFor="footer-email" className="font-dot-matrix text-xs tracking-[0.14em] text-[#A8A59E]">
                STUDIO DISPATCH
              </label>
              {subscribed ? (
                <div className="mt-3 flex items-center gap-2 text-sm text-[#F5F4F1]">
                  <Check className="h-4 w-4 text-[#C85A32]" />
                  <span>Confirmed for Collection 2026 private previews.</span>
                </div>
              ) : (
                <div className="mt-2.5 flex items-center border-b border-[#F5F4F1]/25 pb-2 focus-within:border-[#C85A32]">
                  <input
                    id="footer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full bg-transparent text-sm text-[#F5F4F1] placeholder:text-[#7C7973] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="ml-3 flex h-8 w-8 items-center justify-center rounded-full text-[#F5F4F1] transition-colors hover:bg-[#C85A32]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="font-dot-matrix text-xs tracking-[0.16em] text-[#A8A59E]">
                SHOP
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#D6D3CC]">
                <li>
                  <button type="button" onClick={() => navigate({ page: 'shop', category: 'All' })} className="hover:text-[#C85A32] transition-colors">
                    All Garments
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'shop', category: 'Men' })} className="hover:text-[#C85A32] transition-colors">
                    Menswear
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'shop', category: 'Women' })} className="hover:text-[#C85A32] transition-colors">
                    Womenswear
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'shop', category: 'Accessories' })} className="hover:text-[#C85A32] transition-colors">
                    Accessories
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'collections' })} className="hover:text-[#C85A32] transition-colors">
                    2026 Editions
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-dot-matrix text-xs tracking-[0.16em] text-[#A8A59E]">
                HOUSE
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#D6D3CC]">
                <li>
                  <button type="button" onClick={() => navigate({ page: 'about' })} className="hover:text-[#C85A32] transition-colors">
                    About KOVA
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'contact' })} className="hover:text-[#C85A32] transition-colors">
                    Ateliers & Contact
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'account', tab: 'profile' })} className="hover:text-[#C85A32] transition-colors">
                    Client Account
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'account', tab: 'orders' })} className="hover:text-[#C85A32] transition-colors">
                    Order History
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate({ page: 'wishlist' })} className="hover:text-[#C85A32] transition-colors">
                    Saved Wishlist
                  </button>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-dot-matrix text-xs tracking-[0.16em] text-[#A8A59E]">
                ATELIERS
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#D6D3CC]">
                <li>
                  <p className="font-medium text-[#F5F4F1]">Antwerp</p>
                  <p className="text-xs text-[#9C9991]">Nationalestraat 48</p>
                </li>
                <li>
                  <p className="font-medium text-[#F5F4F1]">Tokyo</p>
                  <p className="text-xs text-[#9C9991]">5-7-21 Minami-Aoyama</p>
                </li>
                <li>
                  <p className="font-medium text-[#F5F4F1]">New York</p>
                  <p className="text-xs text-[#9C9991]">96 Crosby Street</p>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Quiet Legal Row */}
        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-[#F5F4F1]/12 pt-6 text-xs text-[#8A8780] sm:flex-row sm:items-center">
          <p>© 2026 KOVA Architectural Fashion House. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => navigate({ page: 'contact' })} className="hover:text-[#F5F4F1] transition-colors">
              Shipping & Returns
            </button>
            <button type="button" onClick={() => navigate({ page: 'about' })} className="hover:text-[#F5F4F1] transition-colors">
              Material Traceability
            </button>
            <span className="font-dot-matrix tracking-widest text-[#A8A59E]">EDITION 2026</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
