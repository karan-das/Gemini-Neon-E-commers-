import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Check } from 'lucide-react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchModal } from './components/SearchModal';
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { WishlistPage } from './pages/WishlistPage';
import { AccountPage } from './pages/AccountPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';

const AppShell: React.FC = () => {
  const { route, toasts } = useStore();
  const pageContainerRef = useRef<HTMLDivElement>(null);

  const routeKey = JSON.stringify(route);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!pageContainerRef.current) return;
    gsap.fromTo(
      pageContainerRef.current,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' }
    );
  }, [routeKey]);

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return (
          <ShopPage
            initialCategory={route.category ?? 'All'}
            initialCollection={route.collection ?? 'All'}
            initialSort={route.sort ?? 'newest'}
          />
        );
      case 'collections':
        return <CollectionsPage />;
      case 'product':
        return <ProductDetailPage productId={route.productId} />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'account':
        return <AccountPage initialTab={route.tab ?? 'profile'} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4F1] text-[#111111]">
      <Navbar />

      <main ref={pageContainerRef} className="flex-1">
        {renderPage()}
      </main>

      <Footer />

      {/* Interactive Overlays */}
      <CartDrawer />
      <QuickViewModal />
      <SearchModal />

      {/* Subtle Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed right-4 bottom-5 z-50 flex flex-col gap-2 sm:right-6"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-[#111111]/12 bg-[#111111] px-4 py-2.5 text-xs font-medium text-[#F5F4F1] shadow-lg"
          >
            <Check className="h-3.5 w-3.5 text-[#C85A32] shrink-0" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
