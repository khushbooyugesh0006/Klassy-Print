import React, { useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PREFERRED_ORDER = [
  'photo-mugs',
  't-shirts',
  'photo-frames',
  'cushions',
  'mobile-covers',
  'key-rings',
  'pvc-cards'
];

export const CategorySection: React.FC = () => {
  const { categories, setSelectedCategoryFilter, setActiveTab } = useApp();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Build 7 primary categories + "More Categories" tile (8 total in horizontal strip)
  const orderedPrimary = PREFERRED_ORDER
    .map((id) => categories.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const remaining = categories.filter((c) => !PREFERRED_ORDER.includes(c.id));
  const topSeven = [...orderedPrimary, ...remaining].slice(0, 7);

  const handleCategoryClick = (categoryId: string) => {
    setSelectedCategoryFilter(categoryId);
    setActiveTab('shop');
  };

  return (
    <section className="py-1 sm:py-2 bg-[#f1f3f6]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs py-2.5 px-2 sm:px-4">
          {/* Mobile: Horizontal scrolling circular icons (44px, 11px text, ~5-6 visible) | Desktop: 8-col horizontal bar */}
          <div className="flex md:grid md:grid-cols-8 items-start gap-2.5 sm:gap-3 overflow-x-auto md:overflow-visible scrollbar-none">
            {topSeven.map((cat) => {
              const isBroken = failedImages[cat.id];
              return (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => handleCategoryClick(cat.id)}
                  id={`cat-card-${cat.id}`}
                  className="group shrink-0 w-[60px] sm:w-[74px] md:w-full flex flex-col items-center text-center focus:outline-none"
                >
                  <div className="w-[44px] h-[44px] sm:w-[54px] sm:h-[54px] rounded-full bg-sky-50 border border-slate-200 group-hover:border-[#2874f0] overflow-hidden flex items-center justify-center p-1 transition-all group-hover:scale-105">
                    {!isBroken ? (
                      <img
                        src={cat.image}
                        alt={cat.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [cat.id]: true }))
                        }
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <span className="text-lg">{cat.icon}</span>
                    )}
                  </div>
                  <span className="mt-1 text-[11px] sm:text-xs font-semibold text-slate-700 group-hover:text-[#2874f0] leading-tight line-clamp-2">
                    {cat.name}
                  </span>
                </button>
              );
            })}

            {/* 8th Item: More Categories */}
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              id="cat-card-more"
              className="group shrink-0 w-[60px] sm:w-[74px] md:w-full flex flex-col items-center text-center focus:outline-none"
            >
              <div className="w-[44px] h-[44px] sm:w-[54px] sm:h-[54px] rounded-full bg-[#0f172a] group-hover:bg-[#2874f0] text-white flex items-center justify-center transition-colors shadow-xs">
                <LayoutGrid className="w-5 h-5" />
              </div>
              <span className="mt-1 text-[11px] sm:text-xs font-semibold text-slate-800 group-hover:text-[#2874f0] leading-tight line-clamp-2">
                More Categories
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
