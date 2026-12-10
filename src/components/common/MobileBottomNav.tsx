import React from 'react';
import { Home, LayoutGrid, Heart, ShoppingCart, User } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const MobileBottomNav: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    accountSubTab,
    setAccountSubTab,
    openWishlist,
    cartCount,
    wishlist
  } = useApp();

  const isWishlistActive = activeTab === 'account' && accountSubTab === 'wishlist';
  const isAccountActive = activeTab === 'account' && accountSubTab !== 'wishlist';

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-[0_-2px_10px_rgba(15,23,42,0.06)] md:hidden pb-safe"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {/* Home */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeTab === 'home' ? 'text-[#2874f0] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
          id="mobile-nav-home"
        >
          <Home className={`w-5 h-5 ${activeTab === 'home' ? 'stroke-[2.4px]' : ''}`} />
          <span className="text-[10px] mt-0.5 leading-none">Home</span>
        </button>

        {/* Categories */}
        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeTab === 'categories' ? 'text-[#2874f0] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
          id="mobile-nav-categories"
        >
          <LayoutGrid className={`w-5 h-5 ${activeTab === 'categories' ? 'stroke-[2.4px]' : ''}`} />
          <span className="text-[10px] mt-0.5 leading-none">Categories</span>
        </button>

        {/* Wishlist */}
        <button
          type="button"
          onClick={openWishlist}
          className={`relative flex flex-col items-center justify-center h-full transition-colors ${
            isWishlistActive ? 'text-[#2874f0] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
          id="mobile-nav-wishlist"
        >
          <div className="relative">
            <Heart className={`w-5 h-5 ${isWishlistActive ? 'stroke-[2.4px] fill-[#2874f0]/15' : ''}`} />
            {wishlist.length > 0 && (
              <span className="absolute -top-1 -right-2 bg-rose-500 text-white text-[9px] font-black min-w-[14px] h-[14px] px-0.5 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Wishlist</span>
        </button>

        {/* Cart */}
        <button
          type="button"
          onClick={() => setActiveTab('cart')}
          className={`relative flex flex-col items-center justify-center h-full transition-colors ${
            activeTab === 'cart' ? 'text-[#2874f0] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
          id="mobile-nav-cart"
        >
          <div className="relative">
            <ShoppingCart className={`w-5 h-5 ${activeTab === 'cart' ? 'stroke-[2.4px]' : ''}`} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-[#2874f0] text-white text-[9px] font-black min-w-[14px] h-[14px] px-0.5 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Cart</span>
        </button>

        {/* Account */}
        <button
          type="button"
          onClick={() => {
            setAccountSubTab('orders');
            setActiveTab('account');
          }}
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            isAccountActive ? 'text-[#2874f0] font-bold' : 'text-slate-500 hover:text-slate-800'
          }`}
          id="mobile-nav-account"
        >
          <User className={`w-5 h-5 ${isAccountActive ? 'stroke-[2.4px]' : ''}`} />
          <span className="text-[10px] mt-0.5 leading-none">Account</span>
        </button>
      </div>
    </nav>
  );
};
