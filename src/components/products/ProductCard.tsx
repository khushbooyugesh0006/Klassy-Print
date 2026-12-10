import React, { useState } from 'react';
import { Heart, MessageCircle, ShoppingBag, Sparkles, Star } from 'lucide-react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';

interface Props {
  product: Product;
  variant?: 'default' | 'trending-mini';
}

export const ProductCard: React.FC<Props> = ({ product, variant = 'default' }) => {
  const {
    isInWishlist,
    toggleWishlist,
    setSelectedProductId,
    setActiveTab,
    openProductWhatsApp,
    startBuyNow
  } = useApp();

  const [imgError, setImgError] = useState(false);
  const isFavorited = isInWishlist(product.id);

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleCardClick = () => {
    setSelectedProductId(product.id);
    setActiveTab('product-detail');
  };

  const handleWhatsApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    openProductWhatsApp(product);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    startBuyNow(product);
  };

  if (variant === 'trending-mini') {
    return (
      <article
        onClick={handleCardClick}
        id={`product-card-trending-${product.id}`}
        className="group relative bg-white rounded-lg border border-slate-200/90 hover:border-[#2874f0] shadow-xs hover:shadow-md transition-all duration-150 flex flex-col justify-between overflow-hidden cursor-pointer h-full p-1.5 sm:p-2.5"
      >
        {/* Top Row: 1:1 Square Image Container + Mini Wishlist */}
        <div className="relative w-full aspect-square bg-slate-50 rounded-md overflow-hidden mb-1.5">
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="w-full h-full bg-slate-50 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#2874f0]" />
            </div>
          )}

          {/* Mini Wishlist Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label="Toggle Wishlist"
            className="absolute top-1 right-1 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/95 border border-slate-100 text-slate-500 hover:text-rose-600 flex items-center justify-center shadow-2xs"
          >
            <Heart className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${isFavorited ? 'text-rose-600 fill-rose-600' : ''}`} />
          </button>

          {/* Compact Discount Badge */}
          {discountPercent > 0 && (
            <span className="absolute top-1 left-1 bg-emerald-600 text-white text-[8px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded leading-none tabular-nums shadow-2xs">
              {discountPercent}% off
            </span>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col justify-between gap-1">
          <div>
            <h3 className="text-[10px] sm:text-xs font-semibold text-slate-800 group-hover:text-[#2874f0] leading-tight line-clamp-2 min-h-[26px] sm:min-h-[32px]">
              {product.name}
            </h3>

            {/* Rating Label */}
            <div className="flex items-center gap-1 mt-1">
              <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-[8px] sm:text-[10px] font-bold px-1 py-0.5 rounded leading-none tabular-nums">
                {product.rating}
                <Star className="w-2 h-2 sm:w-2.5 sm:h-2.5 fill-white text-white" />
              </span>
              <span className="text-[9px] sm:text-[11px] text-slate-400 hidden sm:inline tabular-nums">
                ({product.reviewCount})
              </span>
            </div>
          </div>

          {/* Price & Two Actions: WhatsApp + Buy Now */}
          <div className="pt-1 space-y-1.5">
            <div className="flex items-baseline gap-1 flex-wrap tabular-nums">
              <span className="text-[11px] sm:text-sm font-extrabold text-slate-900">
                ₹{product.price}
              </span>
              {product.originalPrice && (
                <span className="text-[9px] sm:text-[11px] text-slate-400 line-through">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="py-1 sm:py-1.5 px-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center gap-0.5 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                <span>WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                className="py-1 sm:py-1.5 px-1 rounded bg-[#2874f0] hover:bg-sky-600 text-white text-[9px] sm:text-[10px] font-bold flex items-center justify-center gap-0.5 transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
                <span>Buy Now</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      onClick={handleCardClick}
      id={`product-card-${product.id}`}
      className="group relative bg-white rounded-lg border border-slate-200/90 hover:border-[#2874f0] shadow-xs hover:shadow-md transition-all duration-150 flex flex-col justify-between overflow-hidden cursor-pointer h-full p-2 sm:p-3"
    >
      {/* Product Image Box: Uniform 1:1 Square across entire catalog */}
      <div className="relative w-full aspect-square bg-slate-50 rounded-md overflow-hidden mb-2">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full bg-slate-50 rounded flex flex-col items-center justify-center p-2 text-center">
            <Sparkles className="w-6 h-6 text-[#2874f0] mb-1" />
            <span className="text-[11px] font-semibold text-slate-600 line-clamp-2">
              {product.name}
            </span>
          </div>
        )}

        {/* Top-Right Wishlist Heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label="Toggle Wishlist"
          id={`wishlist-btn-${product.id}`}
          className="absolute top-1.5 right-1.5 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 border border-slate-100 text-slate-500 hover:text-rose-600 flex items-center justify-center shadow-2xs transition-transform active:scale-90"
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFavorited ? 'text-rose-600 fill-rose-600' : ''}`} />
        </button>

        {/* Top-Left Customizable Badge */}
        {product.isCustomizable && (
          <span className="absolute top-1.5 left-1.5 bg-white/95 text-[#0f172a] border border-sky-200 text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 shadow-2xs">
            <Sparkles className="w-2.5 h-2.5 text-[#2874f0]" />
            <span>Custom</span>
          </span>
        )}
      </div>

      {/* Product Info */}
      <div className="flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          {/* Max 2-line Product Title */}
          <h3 className="text-xs sm:text-[13px] font-semibold text-slate-800 group-hover:text-[#2874f0] leading-snug line-clamp-2 min-h-[2.1rem]">
            {product.name}
          </h3>

          {/* Star Rating */}
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-0.5 bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded leading-none tabular-nums">
              {product.rating}
              <Star className="w-2.5 h-2.5 fill-white text-white" />
            </span>
            <span className="text-[11px] text-slate-500 tabular-nums">
              ({product.reviewCount})
            </span>
          </div>
        </div>

        {/* Pricing + Strictly 2 Buttons: WhatsApp & Buy Now */}
        <div className="space-y-2 pt-1">
          <div className="flex items-baseline gap-1.5 flex-wrap tabular-nums">
            <span className="text-sm sm:text-base font-extrabold text-slate-900">
              ₹{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-[11px] sm:text-xs text-slate-400 line-through">
                ₹{product.originalPrice}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="text-[10px] sm:text-[11px] font-bold text-emerald-600">
                {discountPercent}% off
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleWhatsApp}
              id={`whatsapp-btn-${product.id}`}
              className="py-1.5 sm:py-2 px-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all whitespace-nowrap"
            >
              <MessageCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              id={`buy-now-btn-${product.id}`}
              className="py-1.5 sm:py-2 px-1.5 rounded-md bg-[#2874f0] hover:bg-sky-600 active:scale-[0.98] text-white text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1 transition-all whitespace-nowrap"
            >
              <ShoppingBag className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
