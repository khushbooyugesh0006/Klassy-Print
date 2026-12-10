import React from 'react';
import {
  ShieldCheck,
  Palette,
  IndianRupee,
  Sparkles,
  Headphones,
  Truck,
  Star
} from 'lucide-react';
import { TESTIMONIALS } from '../../data/mockData';

export const WhyChooseUs: React.FC = () => {
  const reasons = [
    { icon: ShieldCheck, title: 'Premium Quality', desc: 'Fade-proof sublimation & ceramic' },
    { icon: Palette, title: 'Live Customizer', desc: 'Preview photo & text instantly' },
    { icon: IndianRupee, title: 'Best Prices', desc: 'Starting at ₹99, zero design fees' },
    { icon: Sparkles, title: 'WhatsApp Proof', desc: 'Approve mockup before print' },
    { icon: Headphones, title: 'Direct Support', desc: 'Call/WhatsApp 9905542661' },
    { icon: Truck, title: 'Fast Delivery', desc: '24–48h across Rohtas & Bihar' }
  ];

  return (
    <section className="py-1.5 sm:py-3 pb-4 bg-[#f1f3f6]">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 space-y-2.5">
        {/* Compact Highlights Box */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs p-3 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[17px] sm:text-xl font-extrabold text-slate-900">
              Why Choose Klassy Print
            </h2>
            <span className="text-[11px] font-bold text-[#2874f0] bg-sky-50 px-2 py-0.5 rounded">
              2,500+ Happy Buyers
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3">
            {reasons.map((reason) => {
              const Icon = reason.icon;
              return (
                <div
                  key={reason.title}
                  className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 flex flex-col items-start gap-1.5"
                >
                  <div className="w-8 h-8 rounded-md bg-sky-100 text-[#2874f0] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-xs">{reason.title}</h3>
                  <p className="text-[11px] text-slate-500 leading-snug">{reason.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact Customer Reviews */}
        <div className="bg-white rounded-lg border border-slate-200/80 shadow-xs p-3 sm:p-5">
          <h3 className="text-[17px] sm:text-lg font-extrabold text-slate-900 mb-3">
            Customer Reviews
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 sm:gap-3">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-slate-50 border border-slate-200/70 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center gap-0.5 text-emerald-600 mb-1.5">
                    {[...Array(item.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed line-clamp-3">
                    "{item.comment}"
                  </p>
                </div>
                <div className="flex items-center gap-2.5 pt-2 border-t border-slate-200/70">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    loading="lazy"
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-slate-900 truncate">{item.name}</h4>
                    <p className="text-[10px] text-slate-500 truncate">{item.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
