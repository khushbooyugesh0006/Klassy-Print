import React, { useState } from 'react';
import { 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  MessageCircle, 
  Instagram, 
  Facebook, 
  Youtube, 
  CheckCircle2, 
  Sparkles 
} from 'lucide-react';
import { STORE_INFO } from '../../data/mockData';
import { useApp } from '../../context/AppContext';

export const ContactUsPage: React.FC = () => {
  const { addToast, storeTimings, storeSettings } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('Photo Mugs');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  const ownerName = storeSettings.ownerName || STORE_INFO.owner;
  const brandName = storeSettings.businessName || STORE_INFO.name;
  const storeAddress =
    storeSettings.warehouseAddress || storeSettings.storeAddress || STORE_INFO.address;
  const storePhone = storeSettings.storePhone || STORE_INFO.phone;
  const storeWhatsapp = storeSettings.whatsappNumber || STORE_INFO.whatsapp;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;

    // Send on WhatsApp
    const encoded = encodeURIComponent(
      `*New Inquiry from Website*\n*Name:* ${name}\n*Phone:* ${phone}\n*Service Interested:* ${service}\n*Message:* ${message || 'I would like to inquire about customized gifts.'}`
    );
    window.open(`https://wa.me/91${storeWhatsapp}?text=${encoded}`, '_blank');
    
    setIsSent(true);
    addToast('Inquiry generated! Redirecting to WhatsApp...', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-5 sm:py-8">
      
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-7">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2874f0] bg-sky-50 px-3 py-1 rounded border border-sky-200">
          Get in Touch With Us
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2.5">
          Contact Klassy Print
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Visit our Rajpur studio or connect instantly on WhatsApp for custom orders, quotes, and bulk corporate gifts.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8">
        
        {/* LEFT COLUMN: Store Info & Social Cards */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-5">
            <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-2.5">
              Store & Studio Location
            </h3>

            {/* Store Owner */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">संचालक / Store Owner</h4>
                <p className="text-xs sm:text-sm text-slate-800 font-black mt-0.5">
                  {ownerName} <span className="text-[#2874f0] font-bold">({STORE_INFO.ownerHindi})</span>
                </p>
                <p className="text-xs text-slate-500">
                  Proprietor & Founder • {brandName}
                </p>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Physical Address</h4>
                <p className="text-xs sm:text-sm text-slate-700 font-medium mt-0.5">
                  {storeAddress}
                </p>
                <p className="text-xs text-emerald-700 font-semibold mt-1">
                  Near Durga Mandir, Rajpur • Counter Pickup Available
                </p>
              </div>
            </div>

            {/* Phone & WhatsApp */}
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Phone / WhatsApp</h4>
                <a
                  href={`tel:${storePhone}`}
                  className="text-xs sm:text-sm text-slate-800 font-bold block hover:text-[#2874f0] mt-0.5"
                >
                  +91 {storePhone}
                </a>
                <a
                  href={`https://wa.me/91${storeWhatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-emerald-700 font-bold hover:underline mt-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp Now</span>
                </a>
              </div>
            </div>

            {/* Store Hours */}
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-700 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Opening Hours</h4>
                <p className="text-xs sm:text-sm text-slate-700 mt-0.5 font-medium">
                  {storeTimings}
                </p>
                <span className="text-[10px] text-emerald-600 font-semibold">Open 7 days a week for express printing & pickup</span>
              </div>
            </div>
          </div>

          {/* Social Channels */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">
              Follow Us on Social Media
            </h4>
            <div className="grid grid-cols-3 gap-3">
              <a
                href={STORE_INFO.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <Instagram className="w-5 h-5" />
                <span className="text-[11px] font-bold">@Klassyprint</span>
              </a>

              <a
                href={STORE_INFO.socials.facebook}
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-700 flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <Facebook className="w-5 h-5" />
                <span className="text-[11px] font-bold">Klassy Print</span>
              </a>

              <a
                href={STORE_INFO.socials.youtube}
                target="_blank"
                rel="noreferrer"
                className="p-3 rounded-2xl bg-red-50 hover:bg-red-100 text-red-700 flex flex-col items-center justify-center gap-1 transition-colors"
              >
                <Youtube className="w-5 h-5" />
                <span className="text-[11px] font-bold">Klassy Print</span>
              </a>
            </div>
          </div>

          {/* Interactive Simulated Map Card */}
          <div className="bg-[#0f172a] text-white rounded-xl p-5 relative overflow-hidden shadow-md">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-sky-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                Location Pin
              </span>
              <span className="text-[10px] text-slate-400">PIN: 802219</span>
            </div>
            <p className="font-bold text-sm">Rajpur, Rohtas, Bihar</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Serving Sasaram, Dehri, Buxar, Nokha & all Bihar</p>
            <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between items-center text-xs">
              <span className="text-emerald-400 font-bold">● Studio Open Today</span>
              <a
                href="https://maps.google.com/?q=Rajpur+Rohtas+Bihar+802219"
                target="_blank"
                rel="noreferrer"
                className="text-sky-400 hover:underline font-semibold"
              >
                Open in Google Maps &rarr;
              </a>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Contact Form */}
        <div className="lg:col-span-7 bg-white rounded-xl p-5 sm:p-8 border border-slate-200 shadow-xs">
          <div className="mb-5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2874f0]">
              Quick Inquiry
            </span>
            <h3 className="text-lg sm:text-2xl font-black text-slate-900 mt-1">
              Send us a Message or Custom Order Request
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Need bulk college fest t-shirts, corporate photo mugs, or special wedding frames? We reply within minutes!
            </p>
          </div>

          {isSent ? (
            <div className="p-7 text-center bg-emerald-50 rounded-xl border border-emerald-200 space-y-3">
              <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" />
              <h4 className="font-black text-lg text-emerald-950">Thank You, {name}!</h4>
              <p className="text-xs text-emerald-800">
                Your inquiry has been generated. We have opened WhatsApp to connect you directly with our Rajpur studio printing manager.
              </p>
              <button
                onClick={() => setIsSent(false)}
                className="px-4 py-2 bg-[#0f172a] text-white font-bold text-xs rounded-lg"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Singh"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile (WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 9905542661"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Interested Product / Service</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-bold cursor-pointer"
                  >
                    <option value="Photo Mugs">Custom Photo Mugs</option>
                    <option value="T-Shirt Printing">T-Shirt Printing</option>
                    <option value="Cushion Printing">Cushion Printing</option>
                    <option value="Mobile Cover Printing">Mobile Cover Printing</option>
                    <option value="Photo Frames">Photo Frames</option>
                    <option value="Key Rings">Photo Key Rings</option>
                    <option value="PVC Cards">PVC Cards & ID Cards</option>
                    <option value="Bulk Corporate Order">Bulk Corporate Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Your Message or Requirements</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you'd like to print, quantity, dates, or specific customization ideas..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>Submit & Chat on WhatsApp</span>
              </button>
            </form>
          )}

        </div>

      </div>

    </div>
  );
};
