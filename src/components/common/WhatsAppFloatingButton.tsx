import React, { useState } from 'react';
import { MessageCircle, Phone, Sparkles, X } from 'lucide-react';
import { STORE_INFO } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

export const WhatsAppFloatingButton: React.FC = () => {
  const { storeSettings } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const whatsappNum = storeSettings.whatsappNumber || STORE_INFO.whatsapp;
  const storePhone = storeSettings.storePhone || STORE_INFO.phone;
  const brandName = storeSettings.businessName || STORE_INFO.name;
  const brandLogo = storeSettings.businessLogo || STORE_INFO.logo;

  const startWhatsAppChat = (message: string) => {
    const encoded = encodeURIComponent(message);
    window.open(`https://wa.me/91${whatsappNum}?text=${encoded}`, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-20 sm:bottom-8 right-4 sm:right-6 z-40 flex flex-col items-end">
      {isOpen && (
        <div className="mb-3 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="bg-emerald-700 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={brandLogo}
                  alt={brandName}
                  className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 shadow-xs shrink-0"
                />
                <div>
                  <h4 className="font-bold text-sm tracking-wide uppercase">{brandName}</h4>
                  <p className="text-[11px] text-emerald-100 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse inline-block" />
                    Online • Rajpur, Rohtas
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 text-emerald-100 hover:text-white rounded-lg hover:bg-emerald-600/50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-emerald-100 mt-2 font-serif italic">
              “आपकी यादें, हमारे प्रिंट में ❤️”
            </p>
          </div>

          <div className="p-3.5 space-y-2 bg-slate-50 text-xs">
            <p className="text-slate-600 mb-2">
              Namaste! How can we help customize your memory today?
            </p>
            <button
              onClick={() => startWhatsAppChat('Namaste Klassy Print! I want to customize a Photo Mug / Gift.')}
              className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 font-medium transition-colors flex items-center justify-between"
            >
              <span>☕ Customize Photo Mug / T-Shirt</span>
              <Sparkles className="w-3.5 h-3.5 text-[#2874f0]" />
            </button>
            <button
              onClick={() => startWhatsAppChat('Hi! I want to check prices for bulk printing / corporate gifts.')}
              className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 font-medium transition-colors flex items-center justify-between"
            >
              <span>🖨️ Bulk Printing & Visiting Cards</span>
              <Sparkles className="w-3.5 h-3.5 text-[#2874f0]" />
            </button>
            <button
              onClick={() => startWhatsAppChat('Hello, I need urgent delivery in Rohtas / Bihar. Please help!')}
              className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 font-medium transition-colors flex items-center justify-between"
            >
              <span>⚡ Fast Delivery in Rohtas / Bihar</span>
              <Sparkles className="w-3.5 h-3.5 text-[#2874f0]" />
            </button>

            <a
              href={`tel:${storePhone}`}
              className="flex items-center justify-center gap-2 mt-2 pt-2 border-t border-slate-200 text-slate-600 hover:text-slate-900 font-semibold text-xs py-1"
            >
              <Phone className="w-3.5 h-3.5 text-emerald-600" />
              Call us directly: {storePhone}
            </a>
          </div>
        </div>
      )}

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
        aria-label="Chat on WhatsApp"
        id="whatsapp-floating-btn"
      >
        <MessageCircle className="w-6 h-6 text-white" />
        <span className="hidden sm:inline font-bold text-sm tracking-wide">
          Order on WhatsApp
        </span>
        <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-[#2874f0]"></span>
        </span>
      </button>
    </div>
  );
};
