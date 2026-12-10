import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MobileBottomNav } from './components/common/MobileBottomNav';
import { ToastContainer } from './components/common/ToastContainer';
import { WhatsAppFloatingButton } from './components/common/WhatsAppFloatingButton';
import { BackToTopButton } from './components/common/BackToTopButton';
import { DocumentationModal } from './components/common/DocumentationModal';
import { FestivalAnimationsOverlay } from './components/festival/FestivalAnimationsOverlay';

// Pages & Components
import { HomePage } from './components/home/HomePage';
import { ShopPage } from './components/shop/ShopPage';
import { CategoriesPage } from './components/pages/CategoriesPage';
import { ProductDetailPage } from './components/products/ProductDetailPage';
import { CartDrawerOrPage } from './components/cart/CartDrawerOrPage';
import { CheckoutPage } from './components/checkout/CheckoutPage';
import { TrackOrderPage } from './components/orders/TrackOrderPage';
import { UserAccountPage } from './components/account/UserAccountPage';
import { AdminDashboardPage } from './components/admin/AdminDashboardPage';
import { OffersPage } from './components/pages/OffersPage';
import { AboutUsPage } from './components/pages/AboutUsPage';
import { ContactUsPage } from './components/pages/ContactUsPage';

// Modals
import { ProductCustomizerModal } from './components/products/ProductCustomizerModal';
import { QuickViewModal } from './components/products/QuickViewModal';
import { ErrorBoundary } from './components/common/ErrorBoundary';

const AppContent: React.FC = () => {
  const {
    activeTab,
    isAuthReady,
    isCloudAdminReady,
    isCompletingAdminRecovery,
    isCustomerAuthenticated,
    isCustomerSessionChecking,
    customizerProduct,
    setCustomizerProduct,
    quickViewProduct,
    setQuickViewProduct,
    activeFestivalPreset,
    effectiveFestivalAnimationsEnabled
  } = useApp();

  const [isDocOpen, setIsDocOpen] = useState(false);
  const isFullscreenAdmin =
    activeTab === 'admin' && isAuthReady && isCloudAdminReady && !isCompletingAdminRecovery;

  const renderCurrentPage = () => {
    switch (activeTab) {
      case 'home':
        return <HomePage />;
      case 'shop':
      case 'custom-gifts':
        return <ShopPage />;
      case 'categories':
        return <CategoriesPage />;
      case 'product-detail':
        return <ProductDetailPage />;
      case 'cart':
        return <CartDrawerOrPage />;
      case 'checkout':
        return isCustomerAuthenticated || isCustomerSessionChecking ? (
          <CheckoutPage />
        ) : (
          <UserAccountPage />
        );
      case 'track-order':
        return <TrackOrderPage />;
      case 'account':
        return <UserAccountPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'offers':
        return <OffersPage />;
      case 'about-us':
        return <AboutUsPage />;
      case 'contact':
        return <ContactUsPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f1f3f6] text-slate-900 flex flex-col selection:bg-[#2874f0] selection:text-white font-sans antialiased overflow-x-hidden">
      <FestivalAnimationsOverlay
        festivalId={activeFestivalPreset.id}
        active={effectiveFestivalAnimationsEnabled && !isFullscreenAdmin}
      />

      {!isFullscreenAdmin && <Header onOpenDocs={() => setIsDocOpen(true)} />}

      <main className={`flex-1 ${isFullscreenAdmin ? '' : 'pb-16 md:pb-0'}`} id="main-content">
        {renderCurrentPage()}
      </main>

      {!isFullscreenAdmin && (
        <>
          <Footer onOpenDocs={() => setIsDocOpen(true)} />
          <MobileBottomNav />
          <WhatsAppFloatingButton />
          <BackToTopButton />
        </>
      )}
      <ToastContainer />

      {customizerProduct && (
        <ProductCustomizerModal
          product={customizerProduct}
          onClose={() => setCustomizerProduct(null)}
        />
      )}

      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}

      <DocumentationModal
        isOpen={isDocOpen}
        onClose={() => setIsDocOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
