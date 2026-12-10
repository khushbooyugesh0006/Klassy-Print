import React from 'react';
import { Flame, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../products/ProductCard';

export const TrendingProductsSection: React.FC = () => {
  const { products, setActiveTab, setSelectedCategoryFilter } = useApp();

  const published = products.filter((p) => p.status !== 'Draft');
  const trendingList = published.filter((p) => p.isTrending);
  const displayProducts = (trendingList.length > 0 ? trendingList : published).slice(0, 8);

  if (displayProducts.length === 0) return null;

  return (
    <section className="py-2 sm:py-3.5 bg-[#f1f3f6]" aria-label="Trending Products">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-xs p-3 sm:p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 sm:w-6 sm:h-6 text-[#2874f0] shrink-0" />
              <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Trending Products
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedCategoryFilter('all');
                setActiveTab('shop');
              }}
              className="text-xs sm:text-sm font-bold text-[#2874f0] hover:text-sky-700 inline-flex items-center gap-0.5 shrink-0"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Larger showcase grid: 2 columns on mobile, 3 on tablet, 4 on desktop */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5 lg:gap-4">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
