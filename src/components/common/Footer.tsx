import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Youtube,
  MessageCircle,
  ShieldCheck,
  Truck,
  Clock,
  Heart,
  X,
  Sparkles
} from 'lucide-react';
import { STORE_INFO } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { ActiveTab } from '../../types';

interface FooterProps {
  onOpenDocs?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDocs }) => {
  const { setActiveTab, setSelectedCategoryFilter, setAccountSubTab, storeSettings } = useApp();
  const [modalPolicy, setModalPolicy] = useState<{ title: string; content: string } | null>(null);

  const brandName = storeSettings.businessName || STORE_INFO.name;
  const ownerName = storeSettings.ownerName || STORE_INFO.owner;
  const address = storeSettings.warehouseAddress || storeSettings.storeAddress || STORE_INFO.address;
  const phone = storeSettings.storePhone || STORE_INFO.phone;
  const whatsapp = storeSettings.whatsappNumber || STORE_INFO.whatsapp;

  const openPolicy = (title: string, content: string) => {
    setModalPolicy({ title, content });
  };

  const policies = {
    shipping: {
      title: 'Shipping Policy',
      content: `At KLASSY PRINT, we craft and package each personalized order with utmost love and precision.
      
1. Processing Time: Custom items (photo mugs, cushions, mobile covers, frames) are customized and printed within 24–48 hours of order confirmation and WhatsApp design proof approval.
2. Local Delivery (Rohtas & Bhojpur districts): Delivered within 24–48 hours. Store pickup available same-day at Rajpur, Rohtas.
3. Pan-Bihar & Pan-India: Shipped via reputed couriers (Delhivery, DTDC, Speed Post) arriving within 3–5 business days.
4. Shipping Rates: FREE on all orders above ₹499. Flat ₹49 for orders below ₹499.`
    },
    return: {
      title: 'Return & Replacement Policy',
      content: `Because each item at KLASSY PRINT is uniquely customized with your personal photo, name, or text, standard returns are not possible once printed.

1. Transit Damage Guarantee: If your ceramic mug or acrylic photo frame arrives broken or chipped during delivery, send us an unboxing photo/video on WhatsApp (9905542661) within 24 hours of delivery.
2. Free Instant Replacement: We will re-print and dispatch a brand new replacement free of charge with zero hassle.
3. Print Mistake Guarantee: If there is any spelling error or manufacturing flaw from our side differing from your approved preview, we will replace or refund 100%.`
    },
    privacy: {
      title: 'Privacy Policy',
      content: `Your personal memories, family photographs, and contact numbers are strictly confidential at KLASSY PRINT.

1. Photo Security: Customer photographs uploaded for customization are solely used for printing your ordered items. They are NEVER shared, published, or sold to third parties.
2. Auto Deletion: Digital image files are securely archived for 15 days in case you need a re-order, and then permanently deleted.
3. Contact Details: Your mobile number is used exclusively for order status updates, WhatsApp design proof approvals, and delivery coordination.`
    },
    terms: {
      title: 'Terms & Conditions',
      content: `By purchasing from KLASSY PRINT, you agree to the following terms:

1. Image Quality: The customer is responsible for uploading clear, high-resolution photographs. Our design team will adjust lighting and contrast for optimum print results.
2. Design Approvals: For complex combos, our team may message you on WhatsApp (9905542661) with a digital mockup before final thermal pressing.
3. Intellectual Property: The customer warrants that they hold rights to any personal photos or logos requested for printing.`
    },
    refund: {
      title: 'Refund Policy',
      content: `1. Cancellations: You can cancel your order before the design enters the printing stage (within 2 hours of placing the order) for a 100% full refund.
2. Defective Items: If a suitable replacement cannot be provided for transit damages, a full refund will be processed via UPI or original payment method within 2–4 business days.`
    }
  };

  return (
    <footer className="bg-[#0f172a] text-slate-300 pt-10 pb-20 md:pb-10 border-t border-slate-800">
      {/* Trust Highlight Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-8 mb-8 border-b border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#172554]/60 border border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs sm:text-sm">Fast Bihar Delivery</h4>
            <p className="text-[11px] text-slate-400">Free delivery ₹499+</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#172554]/60 border border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs sm:text-sm">Safe Transit Guarantee</h4>
            <p className="text-[11px] text-slate-400">100% damage replacement</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#172554]/60 border border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs sm:text-sm">WhatsApp Proof</h4>
            <p className="text-[11px] text-slate-400">Approve before printing</p>
          </div>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-[#172554]/60 border border-slate-800">
          <div className="w-9 h-9 rounded-lg bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs sm:text-sm">Local Rohtas Studio</h4>
            <p className="text-[11px] text-slate-400">Same day pickup</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Column 1: Brand Info */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <img
              src={storeSettings.businessLogo || STORE_INFO.logo}
              alt={brandName}
              className="w-9 h-9 rounded-lg object-contain bg-white p-0.5 shadow-xs shrink-0"
            />
            <span className="font-extrabold text-xl tracking-tight text-white uppercase">
              {brandName}
            </span>
          </div>

          <p className="text-sky-300 font-serif italic text-sm">
            “{STORE_INFO.tagline}”
          </p>

          <p className="text-slate-400 text-xs leading-relaxed max-w-md">
            Klassy Print is your custom gifting & digital printing studio based in Rajpur, Rohtas, Bihar. We turn your photographs, milestones, and artwork into permanent high-definition physical treasures.
          </p>

          <div className="space-y-1.5 text-xs text-slate-300 pt-1">
            <div className="flex items-center gap-2 text-sky-300 font-semibold">
              <Sparkles className="w-4 h-4 text-sky-400 shrink-0" />
              <span>संचालक / Owner: <strong className="text-white">{ownerName}</strong> ({STORE_INFO.ownerHindi})</span>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <a href={`tel:${phone}`} className="hover:text-white transition-colors">
                Phone / WhatsApp: +91 {phone}
              </a>
            </div>
          </div>
        </div>

        {/* Column 2: Quick Links & Categories */}
        <div className="space-y-2.5">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-1.5 text-xs">
            {[
              { label: 'Home', tab: 'home' as ActiveTab },
              { label: 'All Products', tab: 'shop' as ActiveTab },
              { label: 'Custom Gifts', tab: 'custom-gifts' as ActiveTab },
              { label: 'My Account', tab: 'account' as ActiveTab, sub: 'profile' as const },
              { label: 'My Orders', tab: 'account' as ActiveTab, sub: 'orders' as const },
              { label: 'Cart', tab: 'cart' as ActiveTab },
              { label: 'Track Order', tab: 'track-order' as ActiveTab },
              { label: 'About Us', tab: 'about-us' as ActiveTab },
              { label: 'Contact Us', tab: 'contact' as ActiveTab },
              { label: 'Admin Portal', tab: 'admin' as ActiveTab }
            ].map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.tab === 'shop') setSelectedCategoryFilter('all');
                    if (item.sub) setAccountSubTab(item.sub);
                    setActiveTab(item.tab);
                  }}
                  className="text-slate-400 hover:text-sky-400 transition-colors"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5">
            {[
              { label: 'Gift Items', id: 'personalized-gifts' },
              { label: 'Photo Printing', id: 'photo-printing' },
              { label: 'T-Shirts', id: 't-shirts' },
              { label: 'Photo Mugs', id: 'photo-mugs' },
              { label: 'Photo Frames', id: 'photo-frames' },
              { label: 'Mobile Covers', id: 'mobile-covers' }
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategoryFilter(cat.id);
                  setActiveTab('shop');
                }}
                className="text-[11px] text-sky-300 hover:text-white bg-[#172554]/70 px-2 py-0.5 rounded"
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Column 3: Customer Support & Policies */}
        <div className="space-y-2.5">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">Customer Support</h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <button
                type="button"
                onClick={() => openPolicy(policies.shipping.title, policies.shipping.content)}
                className="text-slate-400 hover:text-sky-400 transition-colors"
              >
                Shipping Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openPolicy(policies.return.title, policies.return.content)}
                className="text-slate-400 hover:text-sky-400 transition-colors"
              >
                Return & Replacement
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openPolicy(policies.privacy.title, policies.privacy.content)}
                className="text-slate-400 hover:text-sky-400 transition-colors"
              >
                Privacy Policy
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openPolicy(policies.terms.title, policies.terms.content)}
                className="text-slate-400 hover:text-sky-400 transition-colors"
              >
                Terms & Conditions
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openPolicy(policies.refund.title, policies.refund.content)}
                className="text-slate-400 hover:text-sky-400 transition-colors"
              >
                Refund Policy
              </button>
            </li>
            {onOpenDocs && (
              <li>
                <button
                  type="button"
                  onClick={onOpenDocs}
                  className="text-sky-400 hover:text-sky-300 font-semibold transition-colors"
                >
                  Architecture & Setup Guide
                </button>
              </li>
            )}
          </ul>
        </div>

        {/* Column 4: Follow Us & WhatsApp */}
        <div className="space-y-2.5">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">Follow Us</h4>
          <div className="flex flex-col gap-2 text-xs">
            <a
              href={`https://instagram.com/${STORE_INFO.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-slate-300 hover:text-pink-400 transition-colors p-2 rounded-lg bg-[#172554]/60 border border-slate-800"
            >
              <Instagram className="w-4 h-4 text-pink-500" />
              <span>@{STORE_INFO.instagram}</span>
            </a>

            <a
              href={`https://facebook.com/${STORE_INFO.facebook}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-slate-300 hover:text-sky-400 transition-colors p-2 rounded-lg bg-[#172554]/60 border border-slate-800"
            >
              <Facebook className="w-4 h-4 text-sky-500" />
              <span>{STORE_INFO.facebook}</span>
            </a>

            <a
              href={`https://youtube.com/@${STORE_INFO.youtube}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-slate-300 hover:text-red-400 transition-colors p-2 rounded-lg bg-[#172554]/60 border border-slate-800"
            >
              <Youtube className="w-4 h-4 text-red-500" />
              <span>{STORE_INFO.youtube}</span>
            </a>

            <a
              href={`https://wa.me/91${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-slate-300 hover:text-emerald-400 transition-colors p-2 rounded-lg bg-[#172554]/60 border border-slate-800"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              <span>+91 {whatsapp}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 mt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
        <p>© 2026 Klassy Print. All Rights Reserved.</p>
        <p className="flex items-center gap-1">
          Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Bihar & India
        </p>
      </div>

      {/* Policy Modal */}
      {modalPolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white text-slate-900 max-w-lg w-full rounded-xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setModalPolicy(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 mb-3">{modalPolicy.title}</h3>
            <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line space-y-2">
              {modalPolicy.content}
            </div>
            <div className="mt-5 pt-3 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setModalPolicy(null)}
                className="px-4 py-2 bg-[#0f172a] hover:bg-[#172554] text-white text-xs font-bold rounded-lg"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
