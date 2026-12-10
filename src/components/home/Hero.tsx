import React, { useState, useEffect, useCallback } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FestivalSettingsData, FestivalThemePreset } from '../../types';

export interface HeroFestivalPreviewProps {
  settings: FestivalSettingsData;
  preset: FestivalThemePreset;
  active: boolean;
}

interface HeroProps {
  festivalPreview?: HeroFestivalPreviewProps;
  isAdminPreview?: boolean;
}

export const Hero: React.FC<HeroProps> = ({
  festivalPreview,
  isAdminPreview = false
}) => {
  const {
    setActiveTab,
    setCustomizerProduct,
    setSelectedCategoryFilter,
    products,
    banners,
    isFestivalThemeActive,
    activeFestivalPreset,
    festivalSettings,
    userFestivalAnimationEnabled,
    toggleUserFestivalAnimation
  } = useApp();

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeBanners = banners.filter((b) => b.isActive);
  const displayBanners = activeBanners.length > 0 ? activeBanners : banners;
  const totalSlides = displayBanners.length;

  const isFestival = festivalPreview ? festivalPreview.active : isFestivalThemeActive;
  const festPreset = festivalPreview ? festivalPreview.preset : activeFestivalPreset;
  const festSettings = festivalPreview ? festivalPreview.settings : festivalSettings;

  useEffect(() => {
    if (currentSlide >= totalSlides && totalSlides > 0) {
      setCurrentSlide(0);
    }
  }, [currentSlide, totalSlides]);

  const goToNext = useCallback(() => {
    if (totalSlides === 0) return;
    setCurrentSlide((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    if (totalSlides === 0) return;
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused || totalSlides <= 1) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = setInterval(goToNext, 5000);
    return () => clearInterval(timer);
  }, [isPaused, totalSlides, goToNext]);

  if (totalSlides === 0) return null;

  const slide = displayBanners[currentSlide] || displayBanners[0];

  const handleCustomizeSlide = () => {
    if (isAdminPreview) return;
    const matched =
      products.find((p) => p.category === slide.categoryId && p.isCustomizable) ||
      products.find((p) => p.isCustomizable) ||
      products[0];
    if (matched) {
      setCustomizerProduct(matched);
    } else {
      setActiveTab('shop');
    }
  };

  const handleExploreSlideCategory = () => {
    if (isAdminPreview) return;
    setSelectedCategoryFilter(slide.categoryId || 'all');
    setActiveTab('shop');
  };

  return (
    <section
      className={
        isFestival
          ? 'pt-2 pb-1.5 sm:pt-3 sm:pb-2 transition-colors duration-300'
          : 'bg-[#f1f3f6] pt-2 pb-1 sm:pt-3 sm:pb-2'
      }
      style={
        isFestival
          ? {
              background: `linear-gradient(180deg, ${festPreset.stripBgColor}24 0%, #f1f3f6 100%)`
            }
          : undefined
      }
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured Promotions Slider"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4">
        {/* Festive Decorative Perimeter Frame wrapping the Existing Banner (never creates a second banner) */}
        <div
          className={
            isFestival
              ? 'relative rounded-xl p-1 sm:p-1.5 shadow-md transition-all duration-300'
              : 'relative'
          }
          style={
            isFestival
              ? {
                  background: festPreset.bannerGradient,
                  boxShadow: `0 10px 28px -10px ${festPreset.primaryColor}66`
                }
              : undefined
          }
        >
          {/* Decorative Festive Corner & Top Perimeter Accents (purely around existing banner) */}
          {isFestival && (
            <>
              {/* Slim Festival Accent Header Bar integrated into the Hero frame */}
              <div
                className="flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold rounded-t-lg"
                style={{ color: festPreset.stripTextColor }}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  <span aria-hidden="true" className="text-sm leading-none shrink-0">
                    {festPreset.symbolText}
                  </span>
                  <span className="truncate">
                    {festPreset.nameHindi} · {festPreset.nameEnglish} Special
                  </span>
                  {festSettings.discountPercentage > 0 && (
                    <span className="hidden sm:inline text-amber-300 font-black tabular-nums whitespace-nowrap">
                      · UP TO {festSettings.discountPercentage}% OFF
                    </span>
                  )}
                </div>

                {!isAdminPreview && festSettings.animationsEnabled && (
                  <button
                    type="button"
                    onClick={toggleUserFestivalAnimation}
                    className="px-2 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white text-[10px] sm:text-[11px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  >
                    {userFestivalAnimationEnabled ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>Pause Effects</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3" />
                        <span>Play Effects</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Subtle Decorative Festive Corner Sparkle Accents */}
              <div
                aria-hidden="true"
                className="pointer-events-none select-none hidden sm:flex absolute -top-2 -left-2 z-30 w-6 h-6 rounded-full items-center justify-center text-xs shadow-sm border border-white/40"
                style={{ backgroundColor: festPreset.badgeBgColor, color: '#ffffff' }}
              >
                {festPreset.symbolText}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none select-none hidden sm:flex absolute -top-2 -right-2 z-30 w-6 h-6 rounded-full items-center justify-center text-xs shadow-sm border border-white/40"
                style={{ backgroundColor: festPreset.badgeBgColor, color: '#ffffff' }}
              >
                {festPreset.symbolText}
              </div>
            </>
          )}

          {/* EXISTING STORE BANNER SLIDER — 100% PRESERVED (image, headings, buttons, links, controls) */}
          <div
            className={`relative rounded-lg overflow-hidden bg-[#0f172a] shadow-sm border h-[175px] sm:h-[225px] lg:h-[260px] ${
              isFestival ? 'border-white/25' : 'border-slate-200/80'
            }`}
          >
            {displayBanners.map((item, idx) => {
              const isActive = idx === currentSlide;
              const isBroken = failedImages[item.id];
              return (
                <div
                  key={item.id}
                  className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                    isActive ? 'opacity-100 z-0' : 'opacity-0 pointer-events-none'
                  }`}
                >
                  {!isBroken ? (
                    <img
                      src={item.image}
                      alt={item.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#0284c7]" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/95 via-[#0f172a]/80 to-[#0f172a]/20" />
                </div>
              );
            })}

            {/* Overlay Content (Original Slide Text, Highlight, Price, CTA Buttons & Links) */}
            <div className="relative z-10 h-full px-10 sm:px-14 py-4 sm:py-6 flex flex-col justify-center max-w-xl text-white">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-sky-300 mb-1">
                <span>{slide.kicker}</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="text-emerald-400 tabular-nums">{slide.priceTag}</span>
              </div>

              <h1 className="text-base sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight">
                {slide.title}{' '}
                <span className="text-sky-400">{slide.highlight}</span>
              </h1>

              <p className="text-[11px] sm:text-xs text-slate-200 mt-1 line-clamp-2 max-w-md">
                {slide.subtitle}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCustomizeSlide}
                  id="hero-customize-btn"
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-[#2874f0] hover:bg-sky-500 text-white font-bold text-[11px] sm:text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{slide.ctaLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExploreSlideCategory}
                  id="hero-shop-now-btn"
                  className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-md bg-white/15 hover:bg-white/25 text-white font-semibold text-[11px] sm:text-xs inline-flex items-center gap-1 border border-white/25 transition-colors whitespace-nowrap"
                >
                  <span>Shop All</span>
                  <ArrowRight className="w-3 h-3 shrink-0" />
                </button>
              </div>
            </div>

            {totalSlides > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrev}
                  aria-label="Previous slide"
                  className="absolute left-1.5 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0f172a]/70 hover:bg-[#0f172a] text-white border border-white/20 flex items-center justify-center"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={goToNext}
                  aria-label="Next slide"
                  className="absolute right-1.5 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-[#0f172a]/70 hover:bg-[#0f172a] text-white border border-white/20 flex items-center justify-center"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-[#0f172a]/60 px-2.5 py-1 rounded-full">
                  {displayBanners.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === currentSlide ? 'w-5 bg-sky-400' : 'w-1.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
