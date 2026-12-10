import React, { useState, useMemo } from 'react';
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
  Check
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../products/ProductCard';

export const ShopPage: React.FC = () => {
  const {
    products,
    categories,
    searchQuery,
    setSearchQuery,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    activeTab,
    storeSettings
  } = useApp();

  const activeCategoryObj =
    selectedCategoryFilter !== 'all'
      ? categories.find((c) => c.id === selectedCategoryFilter)
      : undefined;
  const pageTitle = activeCategoryObj
    ? activeCategoryObj.id === 'personalized-gifts'
      ? 'Gift Items & Personalized Gifts'
      : activeCategoryObj.name
    : activeTab === 'custom-gifts'
    ? 'Custom Gifts & Printing'
    : 'All Products & Custom Gifts';
  const freeThreshold = Math.max(0, Number(storeSettings.freeShippingThreshold ?? 499));

  const publishedProducts = useMemo(
    () => products.filter((product) => product.status !== 'Draft'),
    [products]
  );

  const maxCatalogPrice = useMemo(() => {
    const highest = publishedProducts.reduce((max, p) => Math.max(max, p.price), 0);
    return Math.max(1500, Math.ceil(highest / 500) * 500);
  }, [publishedProducts]);

  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'price-low' | 'price-high' | 'rating'>('popular');
  const [maxPriceOverride, setMaxPriceOverride] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number>(0);
  const [customizableOnly, setCustomizableOnly] = useState<boolean>(false);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [isFilterMobileOpen, setIsFilterMobileOpen] = useState<boolean>(false);

  const effectiveMaxPrice = maxPriceOverride !== null ? Math.min(maxPriceOverride, maxCatalogPrice) : maxCatalogPrice;

  const filteredProducts = useMemo(() => {
    return publishedProducts
      .filter((product) => {
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          const matchesName = product.name.toLowerCase().includes(query);
          const matchesCategory = product.categoryName.toLowerCase().includes(query);
          const matchesTags = product.tags.some((tag) => tag.toLowerCase().includes(query));
          const matchesDesc = product.description.toLowerCase().includes(query);
          if (!matchesName && !matchesCategory && !matchesTags && !matchesDesc) {
            return false;
          }
        }

        if (selectedCategoryFilter !== 'all' && product.category !== selectedCategoryFilter) {
          return false;
        }

        if (maxPriceOverride !== null && product.price > effectiveMaxPrice) return false;
        if (minRating > 0 && product.rating < minRating) return false;
        if (customizableOnly && !product.isCustomizable) return false;
        if (inStockOnly && product.stock <= 0) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        return b.reviewCount - a.reviewCount;
      });
  }, [publishedProducts, searchQuery, selectedCategoryFilter, maxPriceOverride, effectiveMaxPrice, minRating, customizableOnly, inStockOnly, sortBy]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setSelectedCategoryFilter('all');
    setMaxPriceOverride(null);
    setMinRating(0);
    setCustomizableOnly(false);
    setInStockOnly(false);
    setSortBy('popular');
  };

  const activeFiltersCount =
    (selectedCategoryFilter !== 'all' ? 1 : 0) +
    (maxPriceOverride !== null && maxPriceOverride < maxCatalogPrice ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (customizableOnly ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (searchQuery ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-4 sm:py-6">
      {/* Compact Header & Search/Sort Toolbar */}
      <div className="bg-white rounded-lg border border-slate-200 p-3 sm:p-4 shadow-xs mb-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              {pageTitle}
            </h1>
            <p className="text-xs text-slate-500">
              Showing {filteredProducts.length} of {publishedProducts.length} customizable products
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded self-start sm:self-auto">
            Free Shipping on Orders ₹{freeThreshold}+
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search mugs, t-shirts, frames, key rings, PVC cards..."
              className="w-full pl-9 pr-8 py-2 bg-slate-50 focus:bg-white text-xs sm:text-sm rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFilterMobileOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#2874f0]" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#2874f0] text-white text-[10px] flex items-center justify-center font-black">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-700 flex-1 sm:flex-initial">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="bg-transparent text-slate-900 font-bold outline-hidden cursor-pointer w-full"
              >
                <option value="popular">Most Popular</option>
                <option value="newest">New Arrivals</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="rating">Best Rated</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout: Slim Sidebar + 2/3-4/4/5 Product Grid */}
      <div className="flex flex-col lg:flex-row gap-3 items-start">
        <aside
          className={`${
            isFilterMobileOpen
              ? 'fixed inset-0 z-50 bg-white p-5 overflow-y-auto block'
              : 'hidden lg:block w-52 xl:w-56 shrink-0 bg-white rounded-lg border border-slate-200 p-3.5 shadow-xs'
          } space-y-4`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-[#2874f0]" />
              Filters
            </h3>
            <div className="flex items-center gap-2">
              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-xs font-bold text-[#2874f0] hover:underline flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
              {isFilterMobileOpen && (
                <button
                  type="button"
                  onClick={() => setIsFilterMobileOpen(false)}
                  className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-1.5">
            <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Category
            </h4>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedCategoryFilter('all')}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center justify-between transition-colors ${
                  selectedCategoryFilter === 'all'
                    ? 'bg-sky-50 text-[#2874f0] font-bold'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>All Categories</span>
                <span className="text-[10px] text-slate-400">{publishedProducts.length}</span>
              </button>

              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedCategoryFilter(cat.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center justify-between transition-colors ${
                    selectedCategoryFilter === cat.id
                      ? 'bg-sky-50 text-[#2874f0] font-bold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <span>{cat.icon}</span>
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {publishedProducts.filter((p) => p.category === cat.id).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-black uppercase tracking-wider text-slate-500 text-[11px]">Max Price</span>
              <span className="font-extrabold text-slate-900">₹{effectiveMaxPrice}</span>
            </div>
            <input
              type="range"
              min={99}
              max={maxCatalogPrice}
              step={50}
              value={effectiveMaxPrice}
              onChange={(e) => setMaxPriceOverride(Number(e.target.value))}
              className="w-full accent-[#2874f0] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
              <span>₹99</span>
              <span>₹{maxCatalogPrice.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Rating */}
          <div className="space-y-1.5 border-t border-slate-200 pt-3">
            <h4 className="text-[11px] font-black uppercase tracking-wider text-slate-500">
              Rating
            </h4>
            {[
              { label: 'All Ratings', value: 0 },
              { label: '4.8 ★ & above', value: 4.8 },
              { label: '4.5 ★ & above', value: 4.5 },
              { label: '4.0 ★ & above', value: 4.0 }
            ].map((rate) => (
              <button
                type="button"
                key={rate.value}
                onClick={() => setMinRating(rate.value)}
                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-semibold flex items-center justify-between ${
                  minRating === rate.value
                    ? 'bg-[#0f172a] text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span>{rate.label}</span>
                {minRating === rate.value && <Check className="w-3.5 h-3.5 text-sky-400" />}
              </button>
            ))}
          </div>

          {/* Features */}
          <div className="space-y-2 border-t border-slate-200 pt-3">
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={customizableOnly}
                onChange={(e) => setCustomizableOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2874f0]"
              />
              <span className="font-semibold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#2874f0]" />
                Customizable Only
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 rounded accent-[#2874f0]"
              />
              <span className="font-semibold">In Stock Only</span>
            </label>
          </div>

          {isFilterMobileOpen && (
            <div className="pt-4">
              <button
                type="button"
                onClick={() => setIsFilterMobileOpen(false)}
                className="w-full py-2.5 bg-[#2874f0] text-white font-bold rounded-lg text-xs"
              >
                Apply Filters ({filteredProducts.length} Results)
              </button>
            </div>
          )}
        </aside>

        {/* Product Grid */}
        <div className="flex-1 w-full">
          {activeFiltersCount > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
              {selectedCategoryFilter !== 'all' && (
                <span className="bg-white text-[#2874f0] text-[11px] font-bold px-2.5 py-1 rounded border border-sky-200 flex items-center gap-1">
                  {categories.find((c) => c.id === selectedCategoryFilter)?.name || selectedCategoryFilter}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategoryFilter('all')} />
                </span>
              )}
              {searchQuery && (
                <span className="bg-white text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded border border-slate-200 flex items-center gap-1">
                  "{searchQuery}"
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                </span>
              )}
              {maxPriceOverride !== null && maxPriceOverride < maxCatalogPrice && (
                <span className="bg-white text-slate-800 text-[11px] font-bold px-2.5 py-1 rounded border border-slate-200 flex items-center gap-1">
                  Under ₹{effectiveMaxPrice}
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setMaxPriceOverride(null)} />
                </span>
              )}
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-[11px] font-bold text-[#2874f0] hover:underline ml-1"
              >
                Clear all
              </button>
            </div>
          )}

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg p-8 sm:p-12 text-center border border-slate-200 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-sky-50 text-[#2874f0] flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                No matching products found
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Try searching for "mug", "t-shirt", "cushion", "key ring", or clear filters.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="px-4 py-2 bg-[#2874f0] hover:bg-sky-600 text-white text-xs font-bold rounded-lg"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
