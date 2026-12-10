import React from 'react';
import { Sparkles, Upload, Type, Eye, ShoppingBag, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CustomizerPromoBanner: React.FC = () => {
  const { setCustomizerProduct, products, setActiveTab } = useApp();

  const handleLaunch = () => {
    const customizable = products.find((p) => p.isCustomizable) || products[0];
    if (customizable) setCustomizerProduct(customizable);
  };

  return (
    <section className="py-1.5 sm:py-2.5 bg-[#f1f3f6]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 space-y-2.5">
        {/* Compact Promotional Strip Banner */}
        <div className="bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#0284c7] text-white rounded-lg p-3.5 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sky-300">
              <Sparkles className="w-3 h-3" />
              Live Photo Customizer Studio
            </span>
            <h3 className="text-base sm:text-xl font-extrabold mt-0.5">
              Upload Your Photo & Preview Live on Mugs, T-Shirts & Frames
            </h3>
            <p className="text-xs text-sky-100/90 mt-0.5">
              Free WhatsApp design proof before thermal printing • Extra 10% OFF with code KLASSY10
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            <button
              type="button"
              onClick={handleLaunch}
              id="try-customizer-banner-btn"
              className="flex-1 sm:flex-initial px-4 py-2 rounded-md bg-white text-[#0f172a] hover:bg-sky-50 font-extrabold text-xs inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#2874f0]" />
              <span>Customize Now</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('offers')}
              className="px-3 py-2 rounded-md bg-white/15 hover:bg-white/25 text-white font-bold text-xs inline-flex items-center gap-1 border border-white/20"
            >
              <span>Offers</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Compact 4-Step How It Works Strip */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs p-3 sm:p-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {[
              { icon: Upload, title: '1. Upload Photo', desc: 'Any clear photo or logo' },
              { icon: Type, title: '2. Add Name & Wish', desc: 'Custom quote or date' },
              { icon: Eye, title: '3. Live Preview', desc: 'Instant mockup check' },
              { icon: ShoppingBag, title: '4. Fast Delivery', desc: '24–48h Bihar shipping' }
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="flex items-center gap-2.5 p-2 rounded-md bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-md bg-sky-100 text-[#2874f0] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{step.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
