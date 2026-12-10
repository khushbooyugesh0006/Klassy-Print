import React from 'react';
import { 
  Sparkles, 
  Heart, 
  MapPin, 
  ShieldCheck, 
  Printer, 
  Palette, 
  Truck, 
  Users, 
  ArrowRight,
  Phone
} from 'lucide-react';
import { STORE_INFO } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

export const AboutUsPage: React.FC = () => {
  const { setActiveTab, storeSettings } = useApp();
  const ownerName = storeSettings.ownerName || STORE_INFO.owner;
  const brandName = storeSettings.businessName || STORE_INFO.name;
  const storeAddress =
    storeSettings.warehouseAddress || storeSettings.storeAddress || STORE_INFO.address;
  const storePhone = storeSettings.storePhone || STORE_INFO.phone;

  return (
    <div className="max-w-5xl mx-auto px-3 sm:px-4 py-6 sm:py-10 space-y-10">
      
      {/* Hero Intro */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="flex justify-center">
          <img
            src={storeSettings.businessLogo || STORE_INFO.logo}
            alt={brandName}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white border border-slate-200 object-contain p-1.5 shadow-sm"
          />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-sky-50 border border-sky-200 text-xs font-bold text-[#0f172a]">
          <MapPin className="w-3.5 h-3.5 text-[#2874f0]" />
          <span>{storeAddress}</span>
        </div>

        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Crafting Lasting Keepsakes in Bihar
        </h1>

        <p className="text-base sm:text-lg font-serif italic text-[#2874f0] font-medium">
          “{STORE_INFO.tagline}”
        </p>

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl mx-auto">
          At <strong>Klassy Print</strong>, we believe every photograph carries a heartbeat — a child’s first laugh, a wedding promise, a birthday surprise, or an unforgettable friendship. We bring those moments to life through premium custom printing.
        </p>
      </div>

      {/* Story & Workshop Visual */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-white rounded-xl p-5 sm:p-8 border border-slate-200 shadow-xs">
        <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
          <span className="text-xs font-black uppercase tracking-wider text-[#2874f0]">
            Our Journey
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900">
            From a Local Rajpur Studio to Bihar's Favorite Gift Brand
          </h2>
          <p>
            Founded in Rajpur, Rohtas, Klassy Print started with a clear mission: to provide the people of Rohtas and surrounding Bihar regions access to world-class personalized gifts without the long waiting times and inflated costs of big metro brands.
          </p>
          <p>
            Whether it’s a single photo mug for your mother’s birthday, customized batch T-shirts for a college fest, or 500 promotional mugs for a local Rohtas business, our team treats every print with meticulous color tuning and care.
          </p>
        </div>

        <div className="relative aspect-4/3 rounded-2xl overflow-hidden shadow-md">
          <img
            src="https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80"
            alt="Printing workshop"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-xs text-white p-3 rounded-xl text-xs">
            <p className="font-bold">Klassy Print Workshop • Rajpur, Rohtas</p>
            <p className="text-[11px] text-slate-300">Modern thermal sublimation presses & DTF printing equipment</p>
          </div>
        </div>
      </div>

      {/* Core Quality Pillars */}
      <div className="space-y-6">
        <h3 className="text-xl sm:text-2xl font-black text-slate-900 text-center">
          What Sets Klassy Print Apart
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center">
              <Printer className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-slate-900">Permanent Sublimation</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              We use 200°C heat transfer that embeds pigment directly into the glaze and fabric — zero peeling, cracking, or wash fading.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-slate-900">Designer Touch</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Before printing, our graphic artists enhance contrast, remove red-eye, and align your photo perfectly to fit the item.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-white border border-slate-200 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
            <h4 className="font-bold text-sm text-slate-900">Express Local Courier</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Local Bihar shipping within 24–48 hours, plus free pickup option directly at our Rajpur retail counter.
            </p>
          </div>
        </div>
      </div>

      {/* Leadership & Store Owner Spotlight */}
      <div className="bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#1e3a8a] text-white rounded-xl p-5 sm:p-7 shadow-md flex flex-col sm:flex-row items-center gap-5">
        <img
          src={storeSettings.businessLogo || STORE_INFO.logo}
          alt={brandName}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-white object-contain p-1.5 shadow-md shrink-0"
        />
        <div className="space-y-1.5 text-center sm:text-left flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-white/10 text-sky-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Store Leadership & Founder</span>
          </div>
          <h3 className="text-xl font-black text-white">
            {ownerName} <span className="text-sky-300 text-base font-bold">({STORE_INFO.ownerHindi})</span>
          </h3>
          <p className="text-xs text-slate-300 font-medium">
            Proprietor & Founder, <strong>{brandName}</strong> • {storeAddress}
          </p>
          <p className="text-xs text-slate-200 leading-relaxed max-w-2xl">
            "हमारा उद्देश्य है कि राजपुर और पूरे रोहतास के परिवारों को सबसे बेहतरीन क्वालिटी के कस्टमाइज्ड गिफ्ट्स, टी-शर्ट्स और फोटो फ्रेम्स उचित दाम और तीव्र डिलीवरी में मिल सकें।"
          </p>
        </div>
      </div>

      {/* Direct Call to Action */}
      <div className="bg-[#2874f0] text-white rounded-xl p-6 sm:p-8 text-center space-y-3 shadow-md">
        <h3 className="text-xl sm:text-2xl font-black">
          Ready to Create Your Custom Gift?
        </h3>
        <p className="text-xs sm:text-sm font-medium max-w-xl mx-auto text-sky-100">
          Upload your favorite photo today or talk to our Rajpur team directly on WhatsApp to get started.
        </p>
        <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <button
            onClick={() => setActiveTab('shop')}
            className="w-full sm:w-auto px-6 py-2.5 bg-[#0f172a] text-white hover:bg-slate-900 font-bold rounded-lg text-xs sm:text-sm shadow-sm transition-transform active:scale-95"
          >
            Explore Catalog
          </button>
          <a
            href={`tel:${storePhone}`}
            className="w-full sm:w-auto px-6 py-2.5 bg-white text-[#0f172a] hover:bg-slate-100 font-bold rounded-lg text-xs sm:text-sm shadow-xs flex items-center justify-center gap-1.5"
          >
            <Phone className="w-4 h-4 text-[#2874f0]" />
            <span>Call Store: +91 {storePhone}</span>
          </a>
        </div>
      </div>

    </div>
  );
};
