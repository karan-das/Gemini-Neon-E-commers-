import React, { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Navbar: React.FC = () => {
  const {
    route,
    navigate,
    cartCount,
    wishlist,
    user,
    setCartOpen,
    setSearchOpen,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [bagPulse, setBagPulse] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount === 0) return;
    setBagPulse(true);
    const t = window.setTimeout(() => setBagPulse(false), 320);
    return () => window.clearTimeout(t);
  }, [cartCount]);

  const navItems = [
    { label: 'Shop', active: route.page === 'shop', onClick: () => navigate({ page: 'shop', category: 'All', collection: 'All' }) },
    { label: 'Collections', active: route.page === 'collections', onClick: () => navigate({ page: 'collections' }) },
    { label: 'About', active: route.page === 'about', onClick: () => navigate({ page: 'about' }) },
    { label: 'Contact', active: route.page === 'contact', onClick: () => navigate({ page: 'contact' }) },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#111111]/10 bg-[#F5F4F1]/92 backdrop-blur-md'
            : 'border-b border-[#111111]/6 bg-[#F5F4F1]'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-10">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="font-dot-matrix text-2xl tracking-[0.18em] text-[#111111] transition-colors hover:text-[#C85A32] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C85A32]"
            aria-label="KOVA Home"
          >
            KOVA
          </button>

          {/* Zone 2: Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-8 text-sm font-medium text-[#6B6965]"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={item.onClick}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 hover:text-[#111111] ${
                  item.active ? 'text-[#111111]' : ''
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#C85A32] transition-transform duration-200 origin-left ${
                    item.active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            ))}
          </nav>

          {/* Zone 3: Minimal Utility Controls & Bag */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search catalog and Atelier styling"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-[#111111]/6"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'wishlist' })}
              aria-label={`Wishlist (${wishlist.length})`}
              className={`relative flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#111111]/6 ${
                route.page === 'wishlist' ? 'text-[#C85A32]' : 'text-[#111111]'
              }`}
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.7} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1.5 font-dot-matrix text-[10px] leading-none text-[#C85A32] tabular">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate({ page: 'account', tab: 'profile' })}
              aria-label={user ? `Account (${user.name})` : 'Sign in or create account'}
              className={`hidden sm:flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#111111]/6 ${
                route.page === 'account' ? 'text-[#C85A32]' : 'text-[#111111]'
              }`}
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              className={`ml-1 flex h-10 items-center gap-2 rounded-full bg-[#111111] px-4 text-xs font-medium text-[#F5F4F1] transition-all duration-200 hover:bg-[#C85A32] whitespace-nowrap shrink-0 ${
                bagPulse ? 'scale-105 bg-[#C85A32]' : 'scale-100'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>Bag</span>
              <span className="font-dot-matrix text-xs tabular">({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="ml-1 flex h-10 w-10 items-center justify-center rounded-full text-[#111111] hover:bg-[#111111]/6 md:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-xs flex-col bg-[#F5F4F1] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#111111]/10 pb-4">
              <span className="font-dot-matrix text-xl tracking-[0.18em] text-[#111111]">KOVA</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#111111] hover:bg-[#111111]/8"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-5">
              {[
                { label: 'Home', action: () => navigate({ page: 'home' }) },
                { label: 'Shop All', action: () => navigate({ page: 'shop', category: 'All', collection: 'All' }) },
                { label: 'Men', action: () => navigate({ page: 'shop', category: 'Men' }) },
                { label: 'Women', action: () => navigate({ page: 'shop', category: 'Women' }) },
                { label: 'Accessories', action: () => navigate({ page: 'shop', category: 'Accessories' }) },
                { label: 'Collections', action: () => navigate({ page: 'collections' }) },
                { label: 'About Us', action: () => navigate({ page: 'about' }) },
                { label: 'Contact', action: () => navigate({ page: 'contact' }) },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    link.action();
                    setMobileOpen(false);
                  }}
                  className="text-left font-dot-matrix text-xl tracking-wider text-[#111111] transition-colors hover:text-[#C85A32]"
                >
                  {link.label}
                </button>
              ))}
            </nav>

            <div className="mt-auto border-t border-[#111111]/10 pt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  navigate({ page: 'account', tab: 'profile' });
                  setMobileOpen(false);
                }}
                className="flex items-center justify-between py-2 text-sm font-medium text-[#111111]"
              >
                <span>{user ? user.name : 'Account / Sign In'}</span>
                <User className="h-4 w-4 text-[#6B6965]" />
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate({ page: 'wishlist' });
                  setMobileOpen(false);
                }}
                className="flex items-center justify-between py-2 text-sm font-medium text-[#111111]"
              >
                <span>Wishlist</span>
                <span className="font-dot-matrix text-xs text-[#C85A32]">{wishlist.length}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate({ page: 'cart' });
                  setMobileOpen(false);
                }}
                className="mt-2 w-full rounded-lg bg-[#111111] py-3 text-center text-sm font-medium text-[#F5F4F1]"
              >
                View Bag ({cartCount})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
