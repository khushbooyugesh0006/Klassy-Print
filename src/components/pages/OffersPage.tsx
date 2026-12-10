import React from 'react';
import { Tag, Sparkles, Copy, Check, ArrowRight, Gift } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OffersPage: React.FC = () => {
  const {
    coupons,
    applyCoupon,
    setActiveTab,
    isFestivalThemeActive,
    festivalSettings,
    activeFestivalPreset
  } = useApp();
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    applyCoupon(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const comboDeals = [
    {
      title: 'Romance & Anniversary Combo',
      items: 'Magic Photo Mug + Soft Velvet Cushion',
      price: '₹599',
      originalPrice: '₹798',
      discount: '25% OFF',
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'Birthday Star Combo',
      items: 'Bio-wash Printed T-Shirt + Customized Mug',
      price: '₹699',
      originalPrice: '₹898',
      discount: '22% OFF',
      image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'Family Keepsake Combo',
      items: 'A4 Wood Photo Frame + 2 Glossy Mugs',
      price: '₹899',
      originalPrice: '₹1,197',
      discount: '25% OFF',
      image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=400&q=80'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-5 sm:py-8">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-7">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2874f0] bg-sky-50 px-3 py-1 rounded border border-sky-200">
          Exclusive Discounts & Savings
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2.5">
          Special Offers & Promotional Deals
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Save on personalized mugs, custom t-shirts, cushions and celebration combos across Bihar.
        </p>
      </div>

      {/* Active Coupons Section */}
      <div className="mb-10">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
          <Tag className="w-4 h-4 text-[#2874f0]" />
          Active Discount Coupons
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {isFestivalThemeActive &&
            festivalSettings.couponCode.trim() &&
            festivalSettings.discountPercentage > 0 && (
              <div
                className="rounded-lg p-4 sm:p-5 border-2 border-dashed shadow-xs flex flex-col justify-between space-y-3 text-white"
                style={{
                  background: activeFestivalPreset.bannerGradient,
                  borderColor: activeFestivalPreset.accentColor
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-black/30 text-amber-200 px-2 py-0.5 rounded">
                      {activeFestivalPreset.symbolText} {activeFestivalPreset.nameHindi} Festival Deal
                    </span>
                    <h3 className="font-black text-xl text-white mt-1.5">
                      {festivalSettings.discountPercentage}% OFF
                    </h3>
                    <p className="text-xs text-slate-100 mt-1 line-clamp-2">
                      {festivalSettings.offerTitle}
                    </p>
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-white/15 text-amber-300 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>

                <div className="pt-3 border-t border-white/20 flex items-center justify-between gap-2.5">
                  <div className="font-mono font-black text-xs sm:text-sm text-slate-900 bg-amber-300 px-2.5 py-1.5 rounded-lg">
                    {festivalSettings.couponCode.trim().toUpperCase()}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(festivalSettings.couponCode.trim().toUpperCase())}
                    className="px-3.5 py-2 rounded-lg bg-white hover:bg-amber-50 text-slate-900 font-bold text-xs flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
                  >
                    {copiedCode === festivalSettings.couponCode.trim().toUpperCase() ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Applied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#2874f0]" />
                        <span>Copy &amp; Apply</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

          {coupons.map((cp) => (
            <div
              key={cp.id || cp.code}
              className="bg-white rounded-lg p-4 sm:p-5 border-2 border-dashed border-sky-300 shadow-xs flex flex-col justify-between space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2874f0] bg-sky-50 px-2 py-0.5 rounded">
                    Verified Deal
                  </span>
                  <h3 className="font-black text-xl text-slate-900 mt-1.5">
                    {cp.discountPercentage}% OFF
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{cp.description}</p>
                </div>
                <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center shrink-0">
                  <Gift className="w-4 h-4" />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
                <div className="font-mono font-black text-xs sm:text-sm text-slate-900 bg-slate-100 px-2.5 py-1.5 rounded-lg">
                  {cp.code}
                </div>

                <button
                  onClick={() => handleCopy(cp.code)}
                  className="px-3.5 py-2 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-transform active:scale-95"
                >
                  {copiedCode === cp.code ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-200" />
                      <span>Applied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy & Apply</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Value Combo Packs */}
      <div>
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 mb-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#2874f0]" />
          Value Celebration Combos
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {comboDeals.map((combo, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-xs flex flex-col justify-between"
            >
              <div className="relative aspect-square bg-slate-100">
                <img src={combo.image} alt={combo.title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 bg-rose-600 text-white font-black text-xs px-2.5 py-0.5 rounded-full shadow-xs">
                  {combo.discount}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-base text-slate-900">{combo.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{combo.items}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-slate-950">{combo.price}</span>
                    <span className="text-xs text-slate-400 line-through">{combo.originalPrice}</span>
                  </div>

                  <button
                    onClick={() => setActiveTab('shop')}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-1"
                  >
                    <span>View Deals</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
