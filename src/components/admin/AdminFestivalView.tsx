import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Loader2,
  Package,
  Power,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Tag
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  FESTIVAL_PRESET_LIST,
  FESTIVAL_PRESETS,
  getFestivalPreset,
  getLocalDateString,
  isFestivalActiveNow
} from '../../data/festivalThemes';
import { FestivalId, FestivalSettingsData } from '../../types';
import { formatINR } from '../../utils/adminHelpers';
import { FestivalAnimationsOverlay } from '../festival/FestivalAnimationsOverlay';
import { FestivalBannerAndOffers } from '../festival/FestivalBannerAndOffers';
import { Hero } from '../home/Hero';

interface AdminFestivalViewProps {
  onOpenBannerManager?: () => void;
}

export const AdminFestivalView: React.FC<AdminFestivalViewProps> = ({
  onOpenBannerManager
}) => {
  const {
    festivalSettings,
    updateFestivalSettings,
    products,
    banners,
    addToast
  } = useApp();

  const [draft, setDraft] = useState<FestivalSettingsData>(festivalSettings);
  const [productSearch, setProductSearch] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  useEffect(() => {
    setDraft(festivalSettings);
  }, [festivalSettings]);

  const draftPreset = useMemo(
    () => getFestivalPreset(draft.activeFestivalId),
    [draft.activeFestivalId]
  );

  const isPublishedLiveNow = useMemo(
    () => isFestivalActiveNow(festivalSettings),
    [festivalSettings]
  );

  const isDraftWouldBeLiveNow = useMemo(
    () => isFestivalActiveNow(draft),
    [draft]
  );

  const activeStoreBannersCount = useMemo(
    () => banners.filter((b) => b.isActive).length,
    [banners]
  );

  const handleSelectFestival = (id: FestivalId) => {
    const nextPreset = FESTIVAL_PRESETS[id];
    const prevPreset = FESTIVAL_PRESETS[draft.activeFestivalId];
    const isTitleDefault =
      !draft.offerTitle.trim() || draft.offerTitle === prevPreset?.defaultOfferTitle;
    const isDescDefault =
      !draft.offerDescription.trim() ||
      draft.offerDescription === prevPreset?.defaultOfferDescription;
    const isCouponDefault =
      !draft.couponCode.trim() || draft.couponCode === prevPreset?.defaultCouponCode;
    const isCtaDefault =
      !draft.ctaLabel.trim() || draft.ctaLabel === prevPreset?.defaultCtaLabel;

    setDraft((prev) => ({
      ...prev,
      activeFestivalId: id,
      offerTitle: isTitleDefault ? nextPreset.defaultOfferTitle : prev.offerTitle,
      offerDescription: isDescDefault
        ? nextPreset.defaultOfferDescription
        : prev.offerDescription,
      discountPercentage:
        prev.discountPercentage === prevPreset?.defaultDiscountPercentage
          ? nextPreset.defaultDiscountPercentage
          : prev.discountPercentage,
      couponCode: isCouponDefault ? nextPreset.defaultCouponCode : prev.couponCode,
      ctaLabel: isCtaDefault ? nextPreset.defaultCtaLabel : prev.ctaLabel
    }));
  };

  const applyFestivalPresetDefaults = () => {
    setDraft((prev) => ({
      ...prev,
      offerTitle: draftPreset.defaultOfferTitle,
      offerDescription: draftPreset.defaultOfferDescription,
      discountPercentage: draftPreset.defaultDiscountPercentage,
      couponCode: draftPreset.defaultCouponCode,
      ctaLabel: draftPreset.defaultCtaLabel
    }));
    addToast(`Loaded ${draftPreset.nameEnglish} default offer & coupon.`, 'info');
  };

  const toggleProductInFestival = (productId: string) => {
    setDraft((prev) => {
      const exists = prev.featuredProductIds.includes(productId);
      if (exists) {
        return {
          ...prev,
          featuredProductIds: prev.featuredProductIds.filter((id) => id !== productId)
        };
      }
      if (prev.featuredProductIds.length >= 24) {
        addToast('Maximum 24 festival special products can be selected.', 'error');
        return prev;
      }
      return {
        ...prev,
        featuredProductIds: [...prev.featuredProductIds, productId]
      };
    });
  };

  const handleSetQuickScheduleWindow = () => {
    const today = new Date();
    const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7);
    setDraft((prev) => ({
      ...prev,
      mode: 'auto',
      startDate: getLocalDateString(today),
      endDate: getLocalDateString(end)
    }));
  };

  const handleSave = async () => {
    if (draft.mode === 'auto' && draft.startDate && draft.endDate && draft.startDate > draft.endDate) {
      addToast('Start Date cannot be after End Date.', 'error');
      return;
    }
    setIsSaving(true);
    try {
      await updateFestivalSettings(draft);
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickTurnOff = async () => {
    const next: FestivalSettingsData = { ...draft, enabled: false };
    setDraft(next);
    setIsSaving(true);
    try {
      await updateFestivalSettings(next);
    } finally {
      setIsSaving(false);
    }
  };

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.status !== 'Draft' &&
        (!q ||
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q)))
    );
  }, [products, productSearch]);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Festival Theme Manager</span>
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-extrabold ${
                isPublishedLiveNow
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {isPublishedLiveNow
                ? `LIVE: ${getFestivalPreset(festivalSettings.activeFestivalId).nameHindi}`
                : 'Normal Navy Theme Active'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Apply Festival Animations, Frame Effects, Special Offers &amp; Auto-Scheduling around your existing Storefront Banner — without overwriting or duplicating any banners.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPreview((v) => !v)}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showPreview ? 'Hide Live Preview' : 'Preview Before Publish'}</span>
          </button>

          {draft.enabled && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleQuickTurnOff()}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
            >
              <Power className="w-4 h-4" />
              <span>Restore Normal Theme</span>
            </button>
          )}

          <button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm whitespace-nowrap disabled:opacity-60"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save &amp; Publish to Website</span>
          </button>
        </div>
      </div>

      {/* Preview Before Publish Panel — Shows the REAL Existing Hero Banner wrapped with Festival Effects */}
      {showPreview && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3 bg-[#0B1739] text-white flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Eye className="w-4 h-4 text-amber-300" />
              <span>
                Storefront Preview ({draftPreset.nameHindi} · {draftPreset.nameEnglish})
              </span>
              {!isDraftWouldBeLiveNow && (
                <span className="text-[11px] text-amber-300 font-semibold">
                  (Currently OFF or outside selected dates — previewing appearance)
                </span>
              )}
            </div>
            <span className="text-[11px] text-sky-200">
              Existing Store Banners: {activeStoreBannersCount} Active · Animations:{' '}
              {draft.animationsEnabled ? 'ON' : 'OFF'}
            </span>
          </div>

          <div className="relative bg-[#f1f3f6] p-2 sm:p-4 overflow-hidden min-h-[280px]">
            <FestivalAnimationsOverlay
              festivalId={draft.activeFestivalId}
              active={draft.animationsEnabled}
              contained
            />
            <div className="relative z-10 space-y-1">
              <Hero
                festivalPreview={{ settings: draft, preset: draftPreset, active: true }}
                isAdminPreview
              />
              <FestivalBannerAndOffers
                previewConfig={{ settings: draft, preset: draftPreset }}
                isAdminPreview
              />
            </div>
          </div>
        </div>
      )}

      {/* Master Switches & Scheduling */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Switches + Schedule */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900">
            1. Activation &amp; Automatic Schedule
          </h2>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
              <div>
                <div className="font-bold text-slate-900">Festival Theme Status</div>
                <div className="text-[11px] text-slate-500">
                  OFF keeps default Navy Blue &amp; White design
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => setDraft((p) => ({ ...p, enabled: e.target.checked }))}
                className="w-5 h-5 accent-[#2563EB] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
              <div>
                <div className="font-bold text-slate-900">Festival Animation Effects</div>
                <div className="text-[11px] text-slate-500">
                  Lightweight particles ({draftPreset.animationLabel})
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.animationsEnabled}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, animationsEnabled: e.target.checked }))
                }
                className="w-5 h-5 accent-[#2563EB] cursor-pointer"
              />
            </label>

            {/* Existing Store Banner Preservation Notice */}
            <div className="p-3 rounded-xl border border-blue-200 bg-blue-50/60 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                  <span>Existing Store Banner Integrated</span>
                </div>
                <div className="text-[11px] text-slate-600 mt-0.5">
                  {activeStoreBannersCount} of {banners.length} store banners active — images, text, links &amp; buttons stay untouched.
                </div>
              </div>
              {onOpenBannerManager && (
                <button
                  type="button"
                  onClick={onOpenBannerManager}
                  className="px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 hover:bg-blue-50 text-[#2563EB] text-[11px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Edit Banners</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Schedule Mode */}
          <div className="pt-2 border-t border-slate-100 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#2563EB]" /> Schedule Control Mode
              </span>
              <button
                type="button"
                onClick={handleSetQuickScheduleWindow}
                className="text-[11px] font-bold text-[#2563EB] hover:underline"
              >
                Auto 7-Day Window
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, mode: 'manual' }))}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  draft.mode === 'manual'
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] font-bold'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-extrabold">Manual Control</div>
                <div className="text-[10px] opacity-80 mt-0.5">Instant ON / OFF anytime</div>
              </button>

              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, mode: 'auto' }))}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  draft.mode === 'auto'
                    ? 'border-[#2563EB] bg-blue-50 text-[#2563EB] font-bold'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-extrabold">Automatic Dates</div>
                <div className="text-[10px] opacity-80 mt-0.5">Active only in date range</div>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Start Date</label>
                <input
                  type="date"
                  value={draft.startDate}
                  onChange={(e) => setDraft((p) => ({ ...p, startDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">End Date</label>
                <input
                  type="date"
                  value={draft.endDate}
                  onChange={(e) => setDraft((p) => ({ ...p, endDate: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
              {!draft.enabled ? (
                <span>Theme is OFF. Customers see the regular Navy Blue &amp; White store.</span>
              ) : draft.mode === 'manual' ? (
                <span className="text-emerald-700 font-semibold">
                  Manual Mode: Theme stays LIVE immediately until you turn it OFF.
                </span>
              ) : isDraftWouldBeLiveNow ? (
                <span className="text-emerald-700 font-semibold">
                  Auto Mode: Today falls inside {draft.startDate || 'Start'} –{' '}
                  {draft.endDate || 'End'}, so theme is LIVE!
                </span>
              ) : (
                <span className="text-amber-700 font-semibold">
                  Auto Mode Scheduled: Will automatically activate between{' '}
                  {draft.startDate || '(Start Date)'} and {draft.endDate || '(End Date)'}.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: 10 Festivals Selector */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                2. Select Festival Theme (10 Indian Festivals)
              </h2>
              <p className="text-xs text-slate-500">
                Choose a festival to apply its curated colors, border frame &amp; custom animations around your existing Banner
              </p>
            </div>
            <button
              type="button"
              onClick={applyFestivalPresetDefaults}
              className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Load Preset Defaults
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
            {FESTIVAL_PRESET_LIST.map((preset) => {
              const selected = draft.activeFestivalId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectFestival(preset.id)}
                  className={`relative rounded-xl border p-3 text-left transition-all flex flex-col justify-between gap-2 ${
                    selected
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/20 bg-blue-50/40 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xl leading-none">{preset.symbolText}</span>
                    <span
                      className="w-4 h-4 rounded-full border border-white shadow-2xs"
                      style={{ background: preset.bannerGradient }}
                    />
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-slate-900 leading-tight">
                      {preset.nameHindi}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-500 truncate">
                      {preset.nameEnglish}
                    </div>
                  </div>
                  {selected && (
                    <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#2563EB] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-bold">{draftPreset.nameHindi} Effect:</span>{' '}
              <span>{draftPreset.animationLabel}</span>
            </div>
            <span className="text-[11px] font-semibold text-amber-800">
              Default Coupon: {draftPreset.defaultCouponCode}
            </span>
          </div>
        </div>
      </div>

      {/* Section 3: Special Offer Strip Content + Section 4: Festival Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Offer & Coupon Settings (Shown directly below Existing Hero Banner) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                3. Special Festival Offers Strip &amp; Coupon
              </h2>
              <p className="text-[11px] text-slate-500">
                Displayed directly below your existing Homepage Banner (zero duplicate banners)
              </p>
            </div>
            {onOpenBannerManager && (
              <button
                type="button"
                onClick={onOpenBannerManager}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Manage Store Banners</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Offer Headline *</label>
              <input
                type="text"
                maxLength={160}
                value={draft.offerTitle}
                onChange={(e) => setDraft((p) => ({ ...p, offerTitle: e.target.value }))}
                placeholder={draftPreset.defaultOfferTitle}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Offer Description</label>
              <textarea
                rows={2}
                maxLength={400}
                value={draft.offerDescription}
                onChange={(e) => setDraft((p) => ({ ...p, offerDescription: e.target.value }))}
                placeholder={draftPreset.defaultOfferDescription}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Discount (%)</label>
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={draft.discountPercentage}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      discountPercentage: Math.max(
                        0,
                        Math.min(95, Number(e.target.value) || 0)
                      )
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
                  <Tag className="w-3 h-3 text-[#2563EB]" /> Coupon Code
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={draft.couponCode}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, couponCode: e.target.value.toUpperCase() }))
                  }
                  placeholder={draftPreset.defaultCouponCode}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold uppercase"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Deals Button Label</label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.ctaLabel}
                  onChange={(e) => setDraft((p) => ({ ...p, ctaLabel: e.target.value }))}
                  placeholder="Browse All Deals"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
            <strong>Existing Banner Protection Active:</strong> Turning Festival Theme ON or OFF never edits, resets, or replaces any banner stored in <strong>Website Management &rarr; Hero Banners</strong>.
          </div>
        </div>

        {/* Festival Special Products Selector */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-[#2563EB]" />
                  <span>4. Select Festival Special Products</span>
                </h2>
                <p className="text-[11px] text-slate-500">
                  Selected: <strong>{draft.featuredProductIds.length}</strong> / 24 (If none selected, top discounted/featured items appear automatically)
                </p>
              </div>
              {draft.featuredProductIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, featuredProductIds: [] }))}
                  className="text-xs font-bold text-rose-600 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Search catalog products by name or category..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {filteredProducts.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-400">
                  No matching published products found.
                </div>
              ) : (
                filteredProducts.map((product) => {
                  const checked = draft.featuredProductIds.includes(product.id);
                  return (
                    <label
                      key={product.id}
                      className={`flex items-center justify-between gap-3 p-2.5 cursor-pointer transition-colors ${
                        checked ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleProductInFestival(product.id)}
                          className="w-4 h-4 accent-[#2563EB] shrink-0"
                        />
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-9 h-9 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {product.name}
                          </div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {product.categoryName} · Stock: {product.stock}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold text-slate-900 tabular-nums shrink-0">
                        {formatINR(product.price)}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => void handleSave()}
              className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save &amp; Publish Festival Theme</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
