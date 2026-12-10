import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Product } from '../../types';
import { ProductCard } from '../products/ProductCard';
import { useApp } from '../../context/AppContext';

interface ProductSectionGridProps {
  title: string;
  products: Product[];
  categoryFilterOnViewAll?: string;
}

export const ProductSectionGrid: React.FC<ProductSectionGridProps> = ({
  title,
  products,
  categoryFilterOnViewAll = 'all'
}) => {
  const { setSelectedCategoryFilter, setActiveTab } = useApp();

  if (products.length === 0) return null;

  return (
    <section className="py-1.5 sm:py-2.5 bg-[#f1f3f6]" aria-label={title}>
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs p-2.5 sm:p-4">
          <div className="flex items-center justify-between mb-2.5 sm:mb-3">
            <h2 className="text-[17px] sm:text-xl font-extrabold text-slate-900 tracking-tight">
              {title}
            </h2>
            <button
              type="button"
              onClick={() => {
                setSelectedCategoryFilter(categoryFilterOnViewAll);
                setActiveTab('shop');
              }}
              className="text-xs sm:text-[13px] font-bold text-[#2874f0] hover:text-sky-700 inline-flex items-center gap-0.5 shrink-0"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
