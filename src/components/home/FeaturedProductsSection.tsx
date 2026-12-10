import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../products/ProductCard';

export const FeaturedProductsSection: React.FC = () => {
  const { products, setActiveTab, setSelectedCategoryFilter } = useApp();
  const [filterTab, setFilterTab] = useState<'all' | 'photo-mugs' | 't-shirts' | 'cushions' | 'photo-frames' | 'combos'>('all');

  const filteredProducts = products
    .filter((product) => {
      if (product.status === 'Draft') return false;
      if (filterTab === 'all') return product.isFeatured;
      if (filterTab === 'combos')
        return product.tags.includes('combo') || product.category === 'personalized-gifts';
      return product.category === filterTab;
    })
    .slice(0, 10);

  return (
    <section className="py-1.5 sm:py-2.5 bg-[#f1f3f6]" aria-label="Featured Products">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs p-2.5 sm:p-4">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2.5 sm:mb-3 gap-2">
            <div className="flex items-center justify-between w-full sm:w-auto">
              <h2 className="text-[17px] sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Featured Products
              </h2>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryFilter('all');
                  setActiveTab('shop');
                }}
                className="sm:hidden text-xs font-bold text-[#2874f0] inline-flex items-center gap-0.5 shrink-0"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
              <div className="flex items-center gap-1">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'photo-mugs', label: 'Mugs' },
                  { id: 't-shirts', label: 'T-Shirts' },
                  { id: 'cushions', label: 'Cushions' },
                  { id: 'photo-frames', label: 'Frames' },
                  { id: 'combos', label: 'Combos' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterTab(tab.id as typeof filterTab)}
                    className={`px-2.5 py-1 rounded text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      filterTab === tab.id
                        ? 'bg-[#2874f0] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedCategoryFilter('all');
                  setActiveTab('shop');
                }}
                className="hidden sm:inline-flex items-center gap-0.5 text-[13px] font-bold text-[#2874f0] hover:text-sky-700 whitespace-nowrap shrink-0 ml-2"
              >
                <span>View All</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Responsive Compact Grid: 2 mobile, 3 sm, 4 md/lg, 5 xl */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-slate-500">
              {products.length === 0
                ? 'Store catalog is ready. Products uploaded from Admin Panel will appear here.'
                : 'No featured products in this category yet.'}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
