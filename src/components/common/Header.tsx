import React, { useState } from 'react';
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  Menu,
  X,
  Phone,
  ShieldCheck,
  Truck,
  Sparkles,
  Pause,
  Play
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { STORE_INFO } from '../../data/mockData';
import { ActiveTab } from '../../types';

interface HeaderProps {
  onOpenDocs?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenDocs }) => {
  const {
    activeTab,
    setActiveTab,
    setAccountSubTab,
    openWishlist,
    cartCount,
    wishlist,
    user,
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    storeSettings,
    isFestivalThemeActive,
    activeFestivalPreset,
    festivalSettings,
    userFestivalAnimationEnabled,
    toggleUserFestivalAnimation
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const brandName = storeSettings.businessName || STORE_INFO.name;
  const ownerName = storeSettings.ownerName || STORE_INFO.owner;
  const storePhone = storeSettings.storePhone || STORE_INFO.phone;
  const freeThreshold = Math.max(0, Number(storeSettings.freeShippingThreshold ?? 499));

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveTab('shop');
    setIsSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  const navLinks: { label: string; tab: ActiveTab }[] = [
    { label: 'Home', tab: 'home' },
    { label: 'All Products', tab: 'shop' },
    { label: 'Categories', tab: 'categories' },
    { label: 'Custom Gifts', tab: 'custom-gifts' },
    { label: 'Offers', tab: 'offers' },
    { label: 'Track Order', tab: 'track-order' },
    { label: 'About Us', tab: 'about-us' },
    { label: 'Contact Us', tab: 'contact' }
  ];

  const categoryQuickLinks: { label: string; categoryId: string }[] = [
    { label: 'Gift Items', categoryId: 'personalized-gifts' },
    { label: 'Photo Printing', categoryId: 'photo-printing' },
    { label: 'T-Shirts', categoryId: 't-shirts' },
    { label: 'Photo Mugs', categoryId: 'photo-mugs' },
    { label: 'Photo Frames', categoryId: 'photo-frames' },
    { label: 'Mobile Covers', categoryId: 'mobile-covers' }
  ];

  const navigateToCategory = (categoryId: string) => {
    setSelectedCategoryFilter(categoryId);
    setActiveTab('shop');
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0f172a] text-white shadow-md">
      {/* Slim Festival Celebration Strip (Visible Only When a Festival Theme Is Active) */}
      {isFestivalThemeActive && (
        <div
          className="px-3 py-1 text-[11px] font-semibold border-b border-white/15"
          style={{
            backgroundColor: activeFestivalPreset.stripBgColor,
            color: activeFestivalPreset.stripTextColor
          }}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span aria-hidden="true" className="shrink-0">
                {activeFestivalPreset.symbolText}
              </span>
              <span className="truncate">
                {activeFestivalPreset.greetingLine}
                {festivalSettings.couponCode
                  ? ` • Code: ${festivalSettings.couponCode.toUpperCase()} (${festivalSettings.discountPercentage}% OFF)`
                  : ''}
              </span>
            </div>
            {festivalSettings.animationsEnabled && (
              <button
                type="button"
                onClick={toggleUserFestivalAnimation}
                aria-label="Toggle Festival Animations"
                className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-black/25 hover:bg-black/40 text-white text-[10px] font-bold whitespace-nowrap transition-colors"
              >
                {userFestivalAnimationEnabled ? (
                  <>
                    <Pause className="w-2.5 h-2.5" />
                    <span>Effects: ON</span>
                  </>
                ) : (
                  <>
                    <Play className="w-2.5 h-2.5" />
                    <span>Effects: OFF</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Top Desktop Micro Info Strip */}
      <div className="bg-[#091022] border-b border-slate-800/80 text-[11px] py-1 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-slate-300">
          <div className="flex items-center gap-3">
            <span className="font-medium text-sky-300">
              Owner: <strong className="text-white">{ownerName}</strong> ({STORE_INFO.ownerHindi})
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">
              Rajpur, Rohtas, Bihar • Free Delivery ₹{freeThreshold}+
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={`tel:${storePhone}`}
              className="flex items-center gap-1 hover:text-sky-300 transition-colors font-medium"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>+91 {storePhone}</span>
            </a>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold transition-colors ${
                activeTab === 'admin'
                  ? 'bg-[#2874f0] text-white'
                  : 'bg-slate-800 text-sky-300 hover:bg-slate-700'
              }`}
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Admin</span>
            </button>
            {onOpenDocs && (
              <button
                type="button"
                onClick={onOpenDocs}
                className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 transition-colors"
              >
                <Sparkles className="w-3 h-3" />
                <span>Guide</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Compact Header Bar (~56px mobile, ~60px desktop) */}
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 h-14 md:h-[60px] flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Mobile Menu + Compact Logo */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="p-1.5 md:hidden text-slate-200 hover:text-white rounded-md hover:bg-white/10"
            aria-label="Open Navigation Menu"
            id="mobile-menu-btn"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedCategoryFilter('all');
              setActiveTab('home');
            }}
            className="flex items-center gap-1.5 text-left select-none min-w-[92px] sm:min-w-0"
            id="brand-logo"
          >
            <img
              src={storeSettings.businessLogo || STORE_INFO.logo}
              alt={brandName}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg object-contain bg-white p-0.5 shrink-0 shadow-xs"
            />
            <div className="leading-none">
              <span className="font-extrabold text-[13px] sm:text-lg tracking-tight text-white block whitespace-nowrap uppercase">
                {brandName}
              </span>
              <span className="text-[9px] sm:text-[10px] text-sky-200/90 font-medium block mt-0.5 truncate max-w-[92px] sm:max-w-none">
                {ownerName}
              </span>
            </div>
          </button>
        </div>

        {/* Center: Flipkart-Style Search Bar (Desktop & Tablet) */}
        <div className="hidden md:flex flex-1 max-w-md lg:max-w-lg">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Search photo mugs, t-shirts, frames, PVC cards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white text-slate-900 text-xs sm:text-sm pl-3.5 pr-9 py-2 rounded-lg border border-transparent focus:border-sky-400 outline-hidden shadow-xs"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-8 top-2.5 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            ) : null}
            <button
              type="submit"
              className="absolute right-2.5 top-2 text-[#2874f0] hover:text-sky-700"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Right: Actions (Search Mobile, Account, Wishlist, Cart) */}
        <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="md:hidden p-1.5 text-slate-100 hover:bg-white/10 rounded-md"
            aria-label="Search Products"
            id="mobile-search-btn"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Account */}
          <button
            type="button"
            onClick={() => {
              setAccountSubTab('orders');
              setActiveTab('account');
            }}
            className="flex items-center gap-1.5 px-2 py-1.5 text-slate-100 hover:bg-white/10 rounded-md transition-colors"
            aria-label="Account"
            id="header-account-btn"
            title="My Account"
          >
            <User className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-semibold max-w-[80px] truncate">
              {user ? user.name.split(' ')[0] : 'Login'}
            </span>
          </button>

          {/* Wishlist */}
          <button
            type="button"
            onClick={openWishlist}
            className="p-1.5 sm:px-2 text-slate-100 hover:bg-white/10 rounded-md relative transition-colors flex items-center gap-1"
            aria-label="Wishlist"
            id="header-wishlist-btn"
            title="Wishlist"
          >
            <Heart className={`w-5 h-5 ${wishlist.length > 0 ? 'text-rose-400 fill-rose-400' : ''}`} />
            <span className="hidden lg:inline text-xs font-semibold">Wishlist</span>
            {wishlist.length > 0 && (
              <span className="absolute top-0.5 right-0.5 lg:static bg-rose-500 text-white text-[9px] font-black min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart */}
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className="p-1.5 sm:px-2.5 text-slate-100 hover:bg-white/10 rounded-md relative transition-colors flex items-center gap-1.5"
            aria-label="Shopping Cart"
            id="header-cart-btn"
            title="Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            <span className="hidden sm:inline text-xs font-semibold">Cart</span>
            {cartCount > 0 && (
              <span className="bg-[#0ea5e9] text-white text-[9px] font-black min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Compact Desktop Navigation Strip */}
      <nav className="hidden md:block bg-[#172554] border-t border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-9">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
            {navLinks.map((link) => {
              const isActive =
                activeTab === link.tab &&
                (link.tab !== 'shop' || selectedCategoryFilter === 'all');
              return (
                <button
                  type="button"
                  key={link.tab}
                  onClick={() => {
                    if (link.tab === 'shop') setSelectedCategoryFilter('all');
                    setActiveTab(link.tab);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2874f0] text-white'
                      : 'text-slate-200 hover:text-white hover:bg-white/10'
                  }`}
                  id={`nav-${link.tab}`}
                >
                  {link.label}
                </button>
              );
            })}
            <span className="text-slate-600 px-1">|</span>
            {categoryQuickLinks.map((cat) => {
              const isCatActive = activeTab === 'shop' && selectedCategoryFilter === cat.categoryId;
              return (
                <button
                  type="button"
                  key={cat.categoryId}
                  onClick={() => navigateToCategory(cat.categoryId)}
                  className={`px-2 py-1 rounded text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    isCatActive
                      ? 'bg-sky-400/20 text-sky-200 border border-sky-400/40'
                      : 'text-sky-200/90 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => {
              setAccountSubTab('orders');
              setActiveTab('account');
            }}
            className="text-[11px] text-sky-200 hover:text-white font-semibold hidden xl:inline whitespace-nowrap ml-2 shrink-0"
          >
            My Orders
          </button>
        </div>
      </nav>

      {/* Mobile Search Bar Dropdown */}
      {isSearchOpen && (
        <div className="p-2.5 bg-[#172554] border-t border-slate-800 md:hidden">
          <form onSubmit={handleSearchSubmit} className="relative w-full flex gap-1.5">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search mugs, t-shirts, frames, PVC cards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus
                className="w-full bg-white text-slate-900 text-xs pl-8 pr-3 py-2 rounded-lg outline-hidden"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            </div>
            <button
              type="submit"
              className="bg-[#2874f0] hover:bg-sky-600 text-white text-xs px-3 py-2 rounded-lg font-bold shrink-0"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden text-slate-900">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col z-10">
            <div className="p-3.5 border-b border-slate-200 flex items-center justify-between bg-[#0f172a] text-white">
              <div className="flex items-center gap-2">
                <img
                  src={storeSettings.businessLogo || STORE_INFO.logo}
                  alt={brandName}
                  className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 shrink-0 shadow-xs"
                />
                <div>
                  <h3 className="font-black text-sm">{brandName}</h3>
                  <p className="text-[10px] text-sky-300 font-medium">Owner: {ownerName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-3.5 py-2 bg-sky-50 border-b border-sky-100 text-[11px] text-slate-800 font-medium flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-[#2874f0] shrink-0" />
              <span>Fast Home Delivery across Rohtas & Bihar</span>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {navLinks.map((link) => (
                <button
                  type="button"
                  key={link.tab}
                  onClick={() => {
                    if (link.tab === 'shop') setSelectedCategoryFilter('all');
                    setActiveTab(link.tab);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between ${
                    activeTab === link.tab && (link.tab !== 'shop' || selectedCategoryFilter === 'all')
                      ? 'bg-sky-50 text-[#2874f0]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span>{link.label}</span>
                  {link.tab === 'offers' && (
                    <span className="text-[10px] bg-sky-100 text-[#2874f0] px-2 py-0.5 rounded font-bold">
                      Deals
                    </span>
                  )}
                </button>
              ))}

              <div className="pt-2 mt-2 border-t border-slate-200">
                <span className="px-3 text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                  Shop By Category
                </span>
                {categoryQuickLinks.map((cat) => (
                  <button
                    type="button"
                    key={cat.categoryId}
                    onClick={() => navigateToCategory(cat.categoryId)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between ${
                      activeTab === 'shop' && selectedCategoryFilter === cat.categoryId
                        ? 'bg-sky-50 text-[#2874f0] font-bold'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat.label}</span>
                  </button>
                ))}
              </div>

              <div className="pt-2 mt-2 border-t border-slate-200 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setAccountSubTab('orders');
                    setActiveTab('account');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  My Account &amp; My Orders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('cart');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  Cart ({cartCount})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('admin');
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 flex items-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#2874f0]" />
                  <span>Admin Dashboard</span>
                </button>
              </div>
            </nav>

            <div className="p-3.5 border-t border-slate-200 bg-slate-50 space-y-2">
              <a
                href={`tel:${storePhone}`}
                className="w-full py-2 px-3 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Store: {storePhone}</span>
              </a>
              <p className="text-center text-[10px] text-slate-500 font-serif italic">
                “{STORE_INFO.tagline}”
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
