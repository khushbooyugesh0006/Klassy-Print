import React, { useState, useEffect } from 'react';
import {
  Star,
  Heart,
  Share2,
  Truck,
  Sparkles,
  ShoppingBag,
  MessageCircle,
  ArrowLeft,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from './ProductCard';

export const ProductDetailPage: React.FC = () => {
  const {
    products,
    selectedProductId,
    setActiveTab,
    isInWishlist,
    toggleWishlist,
    openProductWhatsApp,
    startBuyNow,
    getProductUrl,
    addToast
  } = useApp();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('802219');
  const [deliveryResult, setDeliveryResult] = useState<string>(
    'Delivery to Rajpur / Rohtas within 24–48 Hours (Fast Store Courier)'
  );

  useEffect(() => {
    if (product) {
      setActiveImageIndex(0);
      setSelectedSize(product.customizationOptions?.sizes?.[0] || '');
      setSelectedColor(product.customizationOptions?.colors?.[0] || '');
      setQuantity(1);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-3">
          <Sparkles className="w-10 h-10 text-[#2874f0] mx-auto" />
          <h2 className="text-xl font-extrabold text-slate-900">Product Not Available</h2>
          <p className="text-xs text-slate-500">
            This product may have been removed or the store catalog has not been populated yet.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className="px-5 py-2.5 bg-[#2874f0] hover:bg-sky-600 text-white font-bold rounded-lg text-xs"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  const allImages = [product.image, ...(product.additionalImages || [])];
  const isFavorited = isInWishlist(product.id);
  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.isFeatured))
    .slice(0, 5);

  const checkPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode || pincode.length !== 6) {
      setDeliveryResult('Please enter a valid 6-digit Indian PIN code');
      return;
    }
    if (pincode.startsWith('802') || pincode.startsWith('821') || pincode.startsWith('800')) {
      setDeliveryResult(`Superfast Delivery to ${pincode} (Bihar) in 24–48 Hours! Free Shipping above ₹499.`);
    } else {
      setDeliveryResult(`Express Pan-India Delivery to ${pincode} in 3–5 Business Days.`);
    }
  };

  const handleShare = () => {
    const shareUrl = getProductUrl(product.id);
    if (navigator.share) {
      navigator
        .share({
          title: `KLASSY PRINT - ${product.name}`,
          text: `Check out ${product.name} on Klassy Print: ₹${product.price}`,
          url: shareUrl
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      addToast('Product link copied to clipboard!', 'success');
    }
  };

  const handleWhatsApp = () => {
    openProductWhatsApp(product, {
      quantity,
      selectedColor: selectedColor || undefined,
      selectedSize: selectedSize || undefined
    });
  };

  const handleBuyNow = () => {
    startBuyNow(product, {
      quantity,
      selectedColor: selectedColor || undefined,
      selectedSize: selectedSize || undefined
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-4 sm:py-6">
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveTab('shop')}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#2874f0] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-[#2874f0] flex items-center gap-1 text-xs font-semibold"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className={`px-2.5 py-1.5 rounded-lg border flex items-center gap-1 text-xs font-semibold transition-colors ${
              isFavorited
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'bg-white border-slate-200 text-slate-700'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-rose-600' : ''}`} />
            <span className="hidden sm:inline">{isFavorited ? 'Saved' : 'Wishlist'}</span>
          </button>
        </div>
      </div>

      {/* Main White Card Container */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-3 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        {/* Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-slate-50 border border-slate-200">
            <img
              src={allImages[activeImageIndex] || product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discountPercent > 0 && (
              <span className="absolute top-2.5 left-2.5 bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded">
                {discountPercent}% OFF
              </span>
            )}
            {product.isCustomizable && (
              <span className="absolute top-2.5 right-2.5 bg-[#0f172a] text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Customizable
              </span>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {allImages.map((img, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-14 h-14 aspect-square rounded-lg overflow-hidden shrink-0 border-2 bg-slate-50 ${
                    activeImageIndex === idx ? 'border-[#2874f0]' : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 space-y-1 text-xs text-slate-800">
            <div className="flex items-center gap-1.5 font-bold text-[#0f172a]">
              <Sparkles className="w-4 h-4 text-[#2874f0]" />
              <span>Klassy Print Quality Promise</span>
            </div>
            <ul className="space-y-1 text-slate-600 pl-5 list-disc text-[11px]">
              <li>Free digital proof preview on WhatsApp before printing</li>
              <li>Fade-resistant permanent sublimation technology</li>
              <li>100% Free transit break replacement guarantee</li>
            </ul>
          </div>
        </div>

        {/* Details & Strictly 2 Purchasing Actions */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <span className="text-[11px] uppercase font-bold text-[#2874f0] tracking-wider">
              {product.categoryName}
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-0.5 leading-snug">
              {product.name}
            </h1>

            <div className="flex items-center gap-2.5 mt-2">
              <span className="inline-flex items-center gap-1 bg-emerald-600 text-white font-bold text-xs px-2 py-0.5 rounded">
                {product.rating}
                <Star className="w-3 h-3 fill-white text-white" />
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {product.reviewCount} Verified Reviews
              </span>
            </div>

            <div className="flex items-baseline gap-2.5 mt-3 tabular-nums">
              <span className="text-2xl sm:text-3xl font-black text-slate-950">
                ₹{product.price}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-slate-400 line-through">
                  ₹{product.originalPrice}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs text-emerald-600 font-bold">
                  {discountPercent}% off
                </span>
              )}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-100 pt-3">
            {product.description}
          </p>

          {product.customizationOptions?.colors && product.customizationOptions.colors.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900 block">
                Color / Theme: <span className="text-[#2874f0]">{selectedColor}</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {product.customizationOptions.colors.map((col) => (
                  <button
                    type="button"
                    key={col}
                    onClick={() => setSelectedColor(col)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold border transition-colors ${
                      selectedColor === col
                        ? 'border-[#2874f0] bg-sky-50 text-[#2874f0]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.customizationOptions?.sizes && product.customizationOptions.sizes.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-900 block">
                Size / Variant: <span className="text-[#2874f0]">{selectedSize}</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {product.customizationOptions.sizes.map((size) => (
                  <button
                    type="button"
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 rounded-md text-xs font-bold border transition-colors ${
                      selectedSize === size
                        ? 'border-[#2874f0] bg-sky-50 text-[#2874f0]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-900">Quantity:</span>
            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-7 h-7 rounded hover:bg-white flex items-center justify-center font-bold text-slate-700"
              >
                -
              </button>
              <span className="w-8 text-center text-xs font-black text-slate-900">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="w-7 h-7 rounded hover:bg-white flex items-center justify-center font-bold text-slate-700"
              >
                +
              </button>
            </div>
          </div>

          {/* Primary Actions: Strictly 2 Buttons (WhatsApp + Buy Now) */}
          <div className="pt-2">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleWhatsApp}
                id="detail-whatsapp-btn"
                className="py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={handleBuyNow}
                id="detail-buy-now-btn"
                className="py-3 px-4 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Buy Now (₹{product.price * quantity})</span>
              </button>
            </div>
          </div>

          {/* Delivery Checker */}
          <div className="pt-3 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-2">
              <Truck className="w-4 h-4 text-[#2874f0]" />
              Check Delivery Pin Code
            </h4>
            <form onSubmit={checkPincode} className="flex gap-2 max-w-xs">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit PIN"
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 bg-[#0f172a] text-white text-xs font-bold rounded-lg"
              >
                Check
              </button>
            </form>
            {deliveryResult && (
              <p className="text-[11px] text-emerald-700 font-semibold mt-1.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>{deliveryResult}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-4 bg-white rounded-lg border border-slate-200 shadow-xs p-3 sm:p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[17px] sm:text-xl font-extrabold text-slate-900">
              You May Also Like
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className="text-xs font-bold text-[#2874f0] hover:underline"
            >
              View All &rarr;
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
