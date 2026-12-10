import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CategoriesPage: React.FC = () => {
  const { categories, products, setSelectedCategoryFilter, setActiveTab } = useApp();

  const handleOpenCategory = (categoryId: string) => {
    setSelectedCategoryFilter(categoryId);
    setActiveTab('shop');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8">
      <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-6 shadow-xs mb-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#2874f0]">
              <Sparkles className="w-3.5 h-3.5" />
              All Print Categories
            </span>
            <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 mt-0.5">
              Browse by Category
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a category to view customizable products and pricing
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSelectedCategoryFilter('all');
              setActiveTab('shop');
            }}
            className="self-start sm:self-auto px-3.5 py-2 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <span>View All {products.length} Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-4">
        {categories.map((cat) => {
          const liveCount = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              type="button"
              key={cat.id}
              onClick={() => handleOpenCategory(cat.id)}
              className="group bg-white rounded-lg border border-slate-200 hover:border-[#2874f0] p-3 text-left shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="w-full aspect-square bg-slate-50 rounded-md overflow-hidden mb-2.5">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#2874f0] truncate">
                    {cat.icon} {cat.name}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{cat.hindiName}</p>
                <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-[#2874f0] font-semibold">
                    {liveCount > 0 ? `${liveCount} items` : `${cat.itemCount}+ options`}
                  </span>
                  <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-[#2874f0]" />
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
