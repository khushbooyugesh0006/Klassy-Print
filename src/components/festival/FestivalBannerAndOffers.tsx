import React, { useState } from 'react';
import { ArrowRight, Check, Copy, Tag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FestivalSettingsData, FestivalThemePreset } from '../../types';
import { ProductCard } from '../products/ProductCard';

interface FestivalBannerAndOffersProps {
  previewConfig?: {
    settings: FestivalSettingsData;
    preset: FestivalThemePreset;
  };
  isAdminPreview?: boolean;
}

export const FestivalBannerAndOffers: React.FC<FestivalBannerAndOffersProps> = ({
  previewConfig,
  isAdminPreview = false
}) => {
  const {
    festivalSettings,
    activeFestivalPreset,
    isFestivalThemeActive,
    products,
    applyCoupon,
    setActiveTab,
    setSelectedCategoryFilter,
    addToast
  } = useApp();

  const [copiedCode, setCopiedCode] = useState(false);

  const settings = previewConfig ? previewConfig.settings : festivalSettings;
  const preset = previewConfig ? previewConfig.preset : activeFestivalPreset;
  const isActive = previewConfig ? true : isFestivalThemeActive;

  if (!isActive) return null;

  const publishedProducts = products.filter((p) => p.status !== 'Draft');
  const selectedIds = new Set(settings.featuredProductIds || []);
  const explicitFestivalProducts = publishedProducts.filter((p) => selectedIds.has(p.id));
  const fallbackFestivalProducts = publishedProducts
    .filter(
      (p) =>
        p.isFeatured ||
        p.isTrending ||
        (p.originalPrice !== undefined && p.originalPrice > p.price)
    )
    .slice(0, 5);
  const festivalProducts =
    explicitFestivalProducts.length > 0
      ? explicitFestivalProducts
      : fallbackFestivalProducts.length > 0
      ? fallbackFestivalProducts
      : publishedProducts.slice(0, 5);

  const handleCopyAndApply = () => {
    const code = settings.couponCode.trim().toUpperCase();
    if (!code) {
      if (!isAdminPreview) {
        setSelectedCategoryFilter('all');
        setActiveTab('shop');
      }
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2500);
    if (isAdminPreview) {
      addToast(`Preview: Coupon "${code}" (${settings.discountPercentage}% OFF)`, 'info');
      return;
    }
    applyCoupon(code);
  };

  const handleShopCta = () => {
    if (isAdminPreview) return;
    setSelectedCategoryFilter('all');
    setActiveTab('shop');
  };

  return (
    <section
      aria-label={`${preset.nameEnglish} Special Offers & Festival Products`}
      className="bg-[#f1f3f6] pt-1 pb-2.5 sm:pt-1.5 sm:pb-3.5"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 space-y-3">
        {/* 1. SPECIAL FESTIVAL OFFERS STRIP (DIRECTLY BELOW EXISTING HERO BANNER — NO DUPLICATE BANNER) */}
        <div
          className="bg-white rounded-xl border shadow-xs p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
          style={{ borderColor: `${preset.primaryColor}33` }}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-lg text-white flex items-center justify-center shrink-0 text-lg font-bold shadow-2xs"
              style={{ backgroundColor: preset.primaryColor }}
            >
              {preset.symbolText}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {settings.offerTitle || preset.defaultOfferTitle}
                </h2>
                {settings.discountPercentage > 0 && (
                  <span className="text-xs font-black text-emerald-700 tabular-nums whitespace-nowrap">
                    UP TO {settings.discountPercentage}% OFF
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                {settings.offerDescription || preset.defaultOfferDescription}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {settings.couponCode.trim() && (
              <button
                type="button"
                onClick={handleCopyAndApply}
                className="px-3.5 py-2 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Tag className="w-3.5 h-3.5" />}
                <span>
                  {copiedCode
                    ? `Coupon ${settings.couponCode.trim().toUpperCase()} Applied!`
                    : `Apply Code: ${settings.couponCode.trim().toUpperCase()}`}
                </span>
                {!copiedCode && <Copy className="w-3 h-3 opacity-80" />}
              </button>
            )}
            <button
              type="button"
              onClick={handleShopCta}
              className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap transition-colors"
            >
              <span>{settings.ctaLabel || preset.defaultCtaLabel || 'Browse All Deals'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2. FESTIVAL SPECIAL PRODUCTS */}
        {festivalProducts.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200/90 shadow-xs p-3 sm:p-4">
            <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-1.5">
                  <span>{preset.symbolText}</span>
                  <span>
                    {preset.nameHindi} Festival Products ({festivalProducts.length})
                  </span>
                </h3>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  Handpicked custom gifts, photo mugs, t-shirts &amp; frames for {preset.nameEnglish}
                </p>
              </div>
              {!isAdminPreview && (
                <button
                  type="button"
                  onClick={handleShopCta}
                  className="text-xs font-bold text-[#2874f0] hover:underline inline-flex items-center gap-1 shrink-0 whitespace-nowrap"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              {festivalProducts.slice(0, 10).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
