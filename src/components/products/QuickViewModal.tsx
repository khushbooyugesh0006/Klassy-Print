import React from 'react';
import { X, Star, MessageCircle, ShoppingBag, Heart, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';

interface Props {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<Props> = ({ product, onClose }) => {
  const {
    isInWishlist,
    toggleWishlist,
    setSelectedProductId,
    setActiveTab,
    openProductWhatsApp,
    startBuyNow
  } = useApp();

  if (!product) return null;

  const isFavorited = isInWishlist(product.id);
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleFullDetail = () => {
    setSelectedProductId(product.id);
    setActiveTab('product-detail');
    onClose();
  };

  const handleWhatsApp = () => {
    openProductWhatsApp(product);
    onClose();
  };

  const handleBuyNow = () => {
    startBuyNow(product);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col md:flex-row">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white/90 text-slate-700 hover:text-slate-950 shadow-sm border border-slate-200"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Product Image */}
        <div className="md:w-1/2 aspect-square bg-slate-50 relative overflow-hidden border-b md:border-b-0 md:border-r border-slate-200 shrink-0">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {discountPercent > 0 && (
            <span className="absolute top-3 left-3 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded">
              {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <div className="md:w-1/2 p-5 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-bold text-[#2874f0] tracking-wider">
                {product.categoryName}
              </span>
              <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-[11px] font-bold px-1.5 py-0.5 rounded">
                {product.rating}
                <Star className="w-3 h-3 fill-white text-white" />
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
              {product.name}
            </h3>

            <div className="flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl font-black text-slate-950">₹{product.price}</span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through">₹{product.originalPrice}</span>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{product.description}</p>

            <div className="space-y-1 pt-1 text-[11px] text-slate-500">
              <div className="flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Express dispatch in 24–48 hours across Bihar</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% Free transit break replacement</span>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="flex-1 py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                className="flex-1 py-2.5 px-3 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Buy Now</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`p-2.5 rounded-lg border transition-colors ${
                  isFavorited
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-rose-600' : ''}`} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleFullDetail}
              className="w-full text-center text-xs font-semibold text-[#2874f0] hover:underline flex items-center justify-center gap-1 py-1"
            >
              <span>View full product details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
