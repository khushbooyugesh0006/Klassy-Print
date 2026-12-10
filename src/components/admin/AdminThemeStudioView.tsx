import React, { useMemo, useState } from 'react';
import {
  Palette,
  Search,
  Heart,
  Eye,
  Sliders,
  CheckCircle2,
  Copy,
  Trash2,
  RotateCcw,
  Save,
  Download,
  Printer,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  Upload,
  X,
  Plus
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  InvoiceBodyArchitecture,
  InvoiceColorGroup,
  InvoiceCustomerPosition,
  InvoiceFontFamily,
  InvoiceFooterLayout,
  InvoiceHeaderPosition,
  InvoiceHeaderStyle,
  InvoiceLogoPosition,
  InvoiceOrientation,
  InvoicePaymentLayout,
  InvoiceSignaturePosition,
  InvoiceTableLayout,
  InvoiceThemeCategory,
  InvoiceThemeConfig,
  InvoiceThemeStyleTag,
  InvoiceTitlePosition,
  Order
} from '../../types';
import {
  DEFAULT_INVOICE_THEME,
  INVOICE_THEME_CATEGORIES,
  getBuiltInThemeById,
  sanitizeInvoiceThemeConfig
} from '../../data/invoiceThemes';
import { STORE_INFO } from '../../data/mockData';
import { compressImageFile } from '../../utils/adminHelpers';
import {
  DEFAULT_INVOICE_FOOTER,
  DEFAULT_INVOICE_TERMS,
  buildDocumentSettingsFromStore,
  downloadInvoicePdf
} from '../../utils/documentPdf';
import {
  InvoiceThemeThumbnail,
  ThemedInvoiceRenderer
} from '../common/ThemedInvoiceRenderer';

type StudioTab = 'gallery' | 'favorites' | 'recent' | 'custom' | 'customizer';
type CustomizerTab = 'colors' | 'typography' | 'layout' | 'branding';

const SAMPLE_PREVIEW_ORDER: Order = {
  id: 'KYG-STUDIO-802219',
  date: new Date().toISOString().split('T')[0],
  invoiceNumber: 'INV-KYG-802219',
  invoiceDate: new Date().toISOString().split('T')[0],
  customerName: 'Aarav Sharma',
  customerMobile: '9905542661',
  customerEmail: 'aarav.sharma@example.in',
  shippingAddress: {
    fullName: 'Aarav Sharma',
    mobile: '9905542661',
    houseAddress: 'Station Road, Near Hanuman Mandir',
    villageTown: 'Rajpur',
    district: 'Rohtas',
    state: 'Bihar',
    pinCode: '802219',
    deliveryType: 'delivery'
  },
  items: [
    {
      productId: 'sample-1',
      name: 'Custom Magic Photo Mug (Black Gloss)',
      price: 299,
      quantity: 2,
      image: '',
      customization: { customText: 'Best Wishes', selectedColor: 'Gloss Black' }
    },
    {
      productId: 'sample-2',
      name: 'LED Acrylic Photo Frame (8x12 Inch)',
      price: 699,
      quantity: 1,
      image: '',
      customization: { selectedSize: '8x12' }
    }
  ],
  subtotal: 1297,
  discount: 97,
  shipping: 0,
  total: 1200,
  status: 'Confirmed',
  paymentMethod: 'Online Payment',
  paymentStatus: 'Paid'
};

const COLOR_OPTIONS: InvoiceColorGroup[] = [
  'Blue',
  'Black & Gold',
  'Neutral',
  'Purple',
  'Green',
  'Red',
  'Gradient',
  'Ivory & Bronze'
];

const STYLE_OPTIONS: InvoiceThemeStyleTag[] = [
  'Split',
  'Executive',
  'Minimal',
  'GST Tax',
  'Corporate',
  'Boutique',
  'Sidebar',
  'Creative',
  'Ribbon',
  'Bordered',
  'Compact'
];

const PAGE_SIZE = 12;

export const AdminThemeStudioView: React.FC = () => {
  const {
    allInvoiceThemes,
    customInvoiceThemes,
    activeDefaultTheme,
    storeSettings,
    orders,
    setDefaultInvoiceTheme,
    saveCustomInvoiceTheme,
    deleteCustomInvoiceTheme,
    toggleFavoriteTheme,
    recordRecentTheme,
    updateStoreSettings,
    addToast
  } = useApp();

  const [studioTab, setStudioTab] = useState<StudioTab>('gallery');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<InvoiceThemeCategory | 'ALL'>('ALL');
  const [colorFilter, setColorFilter] = useState<InvoiceColorGroup | 'ALL'>('ALL');
  const [styleFilter, setStyleFilter] = useState<InvoiceThemeStyleTag | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'name'>('popular');
  const [page, setPage] = useState(1);

  // Preview Modal state
  const [previewTheme, setPreviewTheme] = useState<InvoiceThemeConfig | null>(null);
  const [previewOrderId, setPreviewOrderId] = useState<string>('SAMPLE');
  const [previewOrientation, setPreviewOrientation] = useState<InvoiceOrientation>('portrait');

  // Customizer state
  const [draftTheme, setDraftTheme] = useState<InvoiceThemeConfig>(() => ({
    ...activeDefaultTheme
  }));
  const [customizerTab, setCustomizerTab] = useState<CustomizerTab>('colors');
  const [customSaveName, setCustomSaveName] = useState('');
  const [isSavingTheme, setIsSavingTheme] = useState(false);

  // Branding draft fields for Live Branding tab inside Studio
  const [brandName, setBrandName] = useState(storeSettings.businessName || STORE_INFO.name);
  const [ownerName, setOwnerName] = useState(storeSettings.ownerName || STORE_INFO.owner);
  const [brandLogo, setBrandLogo] = useState(storeSettings.businessLogo || STORE_INFO.logo);
  const [brandAddress, setBrandAddress] = useState(
    storeSettings.warehouseAddress || storeSettings.storeAddress || STORE_INFO.address
  );
  const [brandPhone, setBrandPhone] = useState(storeSettings.storePhone || STORE_INFO.phone);
  const [brandEmail, setBrandEmail] = useState(storeSettings.businessEmail || STORE_INFO.email);
  const [brandWebsite, setBrandWebsite] = useState(
    storeSettings.businessWebsite || 'https://klassyprint.in'
  );
  const [brandGst, setBrandGst] = useState(storeSettings.gstNumber || '');
  const [bankName, setBankName] = useState(storeSettings.bankName || '');
  const [bankAc, setBankAc] = useState(storeSettings.bankAccountNumber || '');
  const [bankIfsc, setBankIfsc] = useState(storeSettings.bankIfsc || '');
  const [upiId, setUpiId] = useState(storeSettings.upiId || `${STORE_INFO.phone}@upi`);
  const [defaultGstRate, setDefaultGstRate] = useState(
    String(storeSettings.defaultGstRate ?? 0)
  );
  const [instagram, setInstagram] = useState(storeSettings.socialInstagram || '@klassyprint');
  const [facebook, setFacebook] = useState(storeSettings.socialFacebook || 'Klassy Print Rajpur');
  const [youtube, setYoutube] = useState(storeSettings.socialYoutube || '');
  const [terms, setTerms] = useState(storeSettings.invoiceTerms || DEFAULT_INVOICE_TERMS);
  const [footerNote, setFooterNote] = useState(
    storeSettings.invoiceFooter || DEFAULT_INVOICE_FOOTER
  );

  const favoriteIds = storeSettings.favoriteThemeIds || [];
  const recentIds = storeSettings.recentThemeIds || [];

  const draftSnapshot = useMemo(
    () =>
      buildDocumentSettingsFromStore({
        ...storeSettings,
        businessName: brandName,
        ownerName,
        businessLogo: brandLogo,
        warehouseAddress: brandAddress,
        storePhone: brandPhone,
        businessEmail: brandEmail,
        businessWebsite: brandWebsite,
        gstNumber: brandGst,
        bankName,
        bankAccountNumber: bankAc,
        bankIfsc,
        upiId,
        defaultGstRate: Math.max(0, Math.min(50, Number(defaultGstRate) || 0)),
        socialInstagram: instagram,
        socialFacebook: facebook,
        socialYoutube: youtube,
        invoiceTerms: terms,
        invoiceFooter: footerNote
      }),
    [
      storeSettings,
      brandName,
      ownerName,
      brandLogo,
      brandAddress,
      brandPhone,
      brandEmail,
      brandWebsite,
      brandGst,
      bankName,
      bankAc,
      bankIfsc,
      upiId,
      defaultGstRate,
      instagram,
      facebook,
      youtube,
      terms,
      footerNote
    ]
  );

  const previewOrder: Order = useMemo(() => {
    if (previewOrderId !== 'SAMPLE') {
      const found = orders.find((o) => o.id === previewOrderId);
      if (found) return found;
    }
    return SAMPLE_PREVIEW_ORDER;
  }, [previewOrderId, orders]);

  const filteredThemes = useMemo(() => {
    let base = [...allInvoiceThemes];

    if (studioTab === 'favorites') {
      base = base.filter((t) => favoriteIds.includes(t.id));
    } else if (studioTab === 'recent') {
      base = recentIds
        .map((id) => base.find((t) => t.id === id))
        .filter((t): t is InvoiceThemeConfig => Boolean(t));
    } else if (studioTab === 'custom') {
      base = customInvoiceThemes;
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    if (categoryFilter !== 'ALL') {
      base = base.filter((t) => t.category === categoryFilter);
    }
    if (colorFilter !== 'ALL') {
      base = base.filter((t) => t.colorTag === colorFilter);
    }
    if (styleFilter !== 'ALL') {
      base = base.filter((t) => t.styleTag === styleFilter);
    }

    if (studioTab !== 'recent') {
      if (sortBy === 'popular') {
        base.sort((a, b) => (b.popularityScore || 0) - (a.popularityScore || 0));
      } else if (sortBy === 'newest') {
        base.sort((a, b) => {
          if (a.isCustom !== b.isCustom) return a.isCustom ? -1 : 1;
          return (b.createdOrder || 0) - (a.createdOrder || 0);
        });
      } else {
        base.sort((a, b) => a.name.localeCompare(b.name));
      }
    }

    return base;
  }, [
    allInvoiceThemes,
    customInvoiceThemes,
    studioTab,
    favoriteIds,
    recentIds,
    searchQuery,
    categoryFilter,
    colorFilter,
    styleFilter,
    sortBy
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredThemes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedThemes = filteredThemes.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openPreview = (theme: InvoiceThemeConfig) => {
    setPreviewTheme(theme);
    setPreviewOrientation(theme.orientation || 'portrait');
    void recordRecentTheme(theme.id);
  };

  const openCustomizer = (theme: InvoiceThemeConfig) => {
    setDraftTheme({ ...theme });
    setCustomSaveName(theme.isCustom ? theme.name : `${theme.name} Custom`);
    setStudioTab('customizer');
    void recordRecentTheme(theme.id);
  };

  const handleDuplicateTheme = async (theme: InvoiceThemeConfig) => {
    const newId = `kyg-custom-${Date.now().toString(36)}`;
    const copy: InvoiceThemeConfig = sanitizeInvoiceThemeConfig({
      ...theme,
      id: newId,
      name: `${theme.name} Copy`,
      isCustom: true,
      baseThemeId: theme.baseThemeId || theme.id,
      createdOrder: Math.round(Date.now() / 1000)
    });
    const ok = await saveCustomInvoiceTheme(copy);
    if (ok) {
      setDraftTheme(copy);
      setCustomSaveName(copy.name);
      setStudioTab('custom');
    }
  };

  const handleSaveAsCustomTheme = async () => {
    const trimmedName = customSaveName.trim() || `${draftTheme.name} Custom`;
    const isUpdatingExisting = Boolean(draftTheme.isCustom);
    const id = isUpdatingExisting
      ? draftTheme.id
      : `kyg-custom-${Date.now().toString(36)}`;

    setIsSavingTheme(true);
    try {
      const clean = sanitizeInvoiceThemeConfig({
        ...draftTheme,
        id,
        name: trimmedName,
        isCustom: true,
        baseThemeId: draftTheme.baseThemeId || draftTheme.id,
        createdOrder: draftTheme.createdOrder || Math.round(Date.now() / 1000)
      });
      const ok = await saveCustomInvoiceTheme(clean);
      if (ok) {
        setDraftTheme(clean);
      }
    } finally {
      setIsSavingTheme(false);
    }
  };

  const handleResetDraftTheme = () => {
    const base =
      getBuiltInThemeById(draftTheme.baseThemeId || draftTheme.id) || DEFAULT_INVOICE_THEME;
    setDraftTheme({ ...base });
    setCustomSaveName(`${base.name} Custom`);
    addToast(`Reset to preset "${base.name}"`, 'info');
  };

  const handleSaveBrandingToStore = async () => {
    setIsSavingTheme(true);
    try {
      await updateStoreSettings({
        businessName: brandName.trim() || STORE_INFO.name,
        ownerName: ownerName.trim() || STORE_INFO.owner,
        businessLogo: brandLogo || STORE_INFO.logo,
        warehouseAddress: brandAddress.trim() || STORE_INFO.address,
        storePhone: brandPhone.trim() || STORE_INFO.phone,
        businessEmail: brandEmail.trim(),
        businessWebsite: brandWebsite.trim(),
        gstNumber: brandGst.trim(),
        bankName: bankName.trim(),
        bankAccountNumber: bankAc.trim(),
        bankIfsc: bankIfsc.trim(),
        upiId: upiId.trim(),
        defaultGstRate: Math.max(0, Math.min(50, Number(defaultGstRate) || 0)),
        socialInstagram: instagram.trim(),
        socialFacebook: facebook.trim(),
        socialYoutube: youtube.trim(),
        invoiceTerms: terms.trim(),
        invoiceFooter: footerNote.trim() || DEFAULT_INVOICE_FOOTER
      });
    } finally {
      setIsSavingTheme(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 400, 0.85, 85000);
      setBrandLogo(compressed);
      addToast('Logo loaded in preview! Click "Save Branding Details" to persist.', 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Logo upload failed.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handlePrintModal = () => {
    document.body.classList.add('printing-klassy-doc');
    const cleanup = () => {
      document.body.classList.remove('printing-klassy-doc');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Studio Executive Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2563EB] to-indigo-700 text-white flex items-center justify-center shadow-xs shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 tracking-tight">
              INVOICE THEME STUDIO
            </h2>
            <p className="text-xs text-slate-500">
              {allInvoiceThemes.length} total themes ({allInvoiceThemes.length - customInvoiceThemes.length} built-in across 12 categories · {customInvoiceThemes.length} custom saved)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 text-left">
            <div className="text-[10px] font-bold uppercase text-[#2563EB]">
              Active Default Theme
            </div>
            <div className="font-extrabold text-slate-900 truncate max-w-[210px]">
              {activeDefaultTheme.name}
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCustomizer(activeDefaultTheme)}
            className="px-3.5 py-2 rounded-xl bg-[#0B1739] hover:bg-slate-800 text-white font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Sliders className="w-3.5 h-3.5" /> Customize Default
          </button>
          <button
            type="button"
            onClick={() => openPreview(activeDefaultTheme)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5 text-[#2563EB]" /> Live Preview
          </button>
        </div>
      </div>

      {/* Studio Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 bg-white rounded-2xl border border-slate-200 p-2 shadow-xs">
        {(
          [
            { id: 'gallery', label: `Browse All (${allInvoiceThemes.length})`, icon: Sparkles },
            { id: 'favorites', label: `Favorites (${favoriteIds.length})`, icon: Heart },
            { id: 'recent', label: `Recently Used (${recentIds.length})`, icon: Clock },
            { id: 'custom', label: `Custom Saved (${customInvoiceThemes.length})`, icon: Plus },
            { id: 'customizer', label: 'Live Theme Customizer', icon: Sliders }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = studioTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setStudioTab(tab.id);
                setPage(1);
              }}
              className={`px-3.5 py-2 rounded-xl font-bold inline-flex items-center gap-1.5 transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* =================================================================
          VIEW 1: THEME GALLERY / FAVORITES / RECENT / CUSTOM SAVED
          ================================================================= */}
      {studioTab !== 'customizer' ? (
        <div className="space-y-4">
          {/* Category Quick Filter Strip (Shown in Browse All) */}
          {studioTab === 'gallery' && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3 overflow-x-auto">
              <div className="flex items-center gap-1.5 min-w-max">
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('ALL');
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-colors ${
                    categoryFilter === 'ALL'
                      ? 'bg-[#0B1739] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  All Categories ({allInvoiceThemes.length})
                </button>
                {INVOICE_THEME_CATEGORIES.map((cat) => (
                  <button
                    key={cat.category}
                    type="button"
                    onClick={() => {
                      setCategoryFilter(cat.category);
                      setPage(1);
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                      categoryFilter === cat.category
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cat.accentHex }}
                    />
                    <span>
                      {cat.category} ({cat.count})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search, Color, Style & Sort Bar */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by theme name, ID (kyg-blue-01), or style..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 outline-hidden focus:border-[#2563EB]"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={colorFilter}
                onChange={(e) => {
                  setColorFilter(e.target.value as InvoiceColorGroup | 'ALL');
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                aria-label="Filter by color"
              >
                <option value="ALL">All Colors</option>
                {COLOR_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={styleFilter}
                onChange={(e) => {
                  setStyleFilter(e.target.value as InvoiceThemeStyleTag | 'ALL');
                  setPage(1);
                }}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                aria-label="Filter by style"
              >
                <option value="ALL">All Styles</option>
                {STYLE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest' | 'name')}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                aria-label="Sort themes"
              >
                <option value="popular">Sort: Most Popular</option>
                <option value="newest">Sort: Newest Added</option>
                <option value="name">Sort: Name (A–Z)</option>
              </select>

              {(searchQuery ||
                categoryFilter !== 'ALL' ||
                colorFilter !== 'ALL' ||
                styleFilter !== 'ALL') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('ALL');
                    setColorFilter('ALL');
                    setStyleFilter('ALL');
                    setPage(1);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Theme Cards Grid */}
          {paginatedThemes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
              <Palette className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="font-extrabold text-slate-800 text-sm">
                No invoice themes match the active filter
              </div>
              <p className="text-slate-500">
                Try clearing your search or switching category filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {paginatedThemes.map((theme) => {
                const isDefault = activeDefaultTheme.id === theme.id;
                const isFav = favoriteIds.includes(theme.id);

                return (
                  <div
                    key={theme.id}
                    className={`bg-white rounded-2xl border transition-all p-3.5 flex flex-col justify-between gap-3 shadow-xs hover:shadow-md ${
                      isDefault ? 'border-[#2563EB] ring-2 ring-blue-500/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2.5">
                      {/* Clickable Miniature Thumbnail */}
                      <div className="relative group">
                        <button
                          type="button"
                          onClick={() => openPreview(theme)}
                          className="w-full text-left block focus:outline-hidden"
                        >
                          <InvoiceThemeThumbnail
                            theme={theme}
                            businessName={storeSettings.businessName || STORE_INFO.name}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => void toggleFavoriteTheme(theme.id)}
                          aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                          className={`absolute top-2 right-2 p-1.5 rounded-lg border shadow-xs transition-colors ${
                            isFav
                              ? 'bg-rose-500 border-rose-600 text-white'
                              : 'bg-white/95 border-slate-200 text-slate-500 hover:text-rose-500'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                        </button>

                        {isDefault && (
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-[#2563EB] text-white text-[10px] font-black inline-flex items-center gap-1 shadow-xs">
                            <CheckCircle2 className="w-3 h-3" /> Default
                          </span>
                        )}
                        {theme.isCustom && !isDefault && (
                          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-amber-400 text-[#0B1739] text-[10px] font-black shadow-xs">
                            Custom
                          </span>
                        )}
                      </div>

                      {/* Title & Unboxed Meta */}
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-extrabold text-slate-900 text-sm leading-snug">
                            {theme.name}
                          </h3>
                          <span className="font-mono text-[10px] text-slate-400 shrink-0 pt-0.5">
                            {theme.id}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
                          {theme.category} · {theme.styleTag} ·{' '}
                          {theme.orientation === 'landscape' ? 'Landscape' : 'Portrait'}
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                          {theme.description}
                        </p>
                      </div>
                    </div>

                    {/* Card Action Buttons */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="grid grid-cols-3 gap-1.5">
                        <button
                          type="button"
                          onClick={() => openPreview(theme)}
                          className="px-2 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                        >
                          <Eye className="w-3 h-3" /> Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => openCustomizer(theme)}
                          className="px-2 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563EB] font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap"
                        >
                          <Sliders className="w-3 h-3" /> Customize
                        </button>
                        <button
                          type="button"
                          onClick={() => void setDefaultInvoiceTheme(theme)}
                          disabled={isDefault}
                          className={`px-2 py-1.5 rounded-lg font-bold inline-flex items-center justify-center gap-1 whitespace-nowrap ${
                            isDefault
                              ? 'bg-emerald-100 text-emerald-800 cursor-default'
                              : 'bg-[#0B1739] hover:bg-slate-800 text-white'
                          }`}
                        >
                          {isDefault ? 'Active' : 'Apply'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] pt-0.5">
                        <button
                          type="button"
                          onClick={() => void handleDuplicateTheme(theme)}
                          className="text-slate-600 hover:text-[#2563EB] font-semibold inline-flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" /> Duplicate
                        </button>
                        {theme.isCustom && (
                          <button
                            type="button"
                            onClick={() => void deleteCustomInvoiceTheme(theme.id)}
                            className="text-rose-600 hover:underline font-semibold inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3 h-3" /> Delete Custom
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-slate-600 font-semibold tabular-nums">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredThemes.length)} of {filteredThemes.length}{' '}
                themes
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 disabled:opacity-40 font-bold inline-flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                <span className="px-3 font-bold text-slate-800 tabular-nums">
                  Page {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 disabled:opacity-40 font-bold inline-flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* =================================================================
           VIEW 2: ADVANCED LIVE THEME CUSTOMIZER
           ================================================================= */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {/* Left Panel: Customizer Controls */}
          <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {/* Customizer Sub-tabs */}
            <div className="grid grid-cols-4 border-b border-slate-200 bg-slate-50 text-[11px] font-bold">
              {(
                [
                  { id: 'colors', label: 'A. Colors' },
                  { id: 'typography', label: 'B. Typography' },
                  { id: 'layout', label: 'C. Layout' },
                  { id: 'branding', label: 'D. Branding' }
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCustomizerTab(t.id)}
                  className={`py-3 px-2 text-center border-b-2 transition-colors ${
                    customizerTab === t.id
                      ? 'border-[#2563EB] bg-white text-[#2563EB]'
                      : 'border-transparent text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-4 max-h-[680px] overflow-y-auto">
              {/* Save Name + Theme Switcher */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700">
                    Editing: <strong className="text-slate-900">{draftTheme.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={handleResetDraftTheme}
                    className="text-slate-600 hover:text-[#2563EB] font-bold inline-flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset Preset
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customSaveName}
                    onChange={(e) => setCustomSaveName(e.target.value)}
                    placeholder="Custom theme name..."
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 bg-white font-bold"
                  />
                  <button
                    type="button"
                    disabled={isSavingTheme}
                    onClick={() => void handleSaveAsCustomTheme()}
                    className="px-3 py-2 rounded-lg bg-[#0B1739] hover:bg-slate-800 disabled:opacity-50 text-white font-bold inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Custom
                  </button>
                </div>
              </div>

              {/* A. COLORS */}
              {customizerTab === 'colors' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      ['primaryColor', 'Primary Color'],
                      ['secondaryColor', 'Secondary Color'],
                      ['backgroundColor', 'Background Color'],
                      ['textColor', 'Text Color'],
                      ['headerColor', 'Header Color'],
                      ['headerTextColor', 'Header Text Color'],
                      ['tableHeaderColor', 'Table Header Color'],
                      ['tableHeaderTextColor', 'Table Header Text'],
                      ['borderColor', 'Border Color'],
                      ['footerColor', 'Footer Color'],
                      ['footerTextColor', 'Footer Text Color'],
                      ['accentTint', 'Highlight / Card Tint']
                    ] as const
                  ).map(([field, label]) => (
                    <div
                      key={field}
                      className="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <span className="font-bold text-slate-700 text-[11px]">{label}</span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={draftTheme[field]}
                          onChange={(e) =>
                            setDraftTheme((prev) => ({ ...prev, [field]: e.target.value }))
                          }
                          className="w-7 h-7 rounded border border-slate-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={draftTheme[field]}
                          onChange={(e) =>
                            setDraftTheme((prev) => ({ ...prev, [field]: e.target.value }))
                          }
                          className="w-18 px-1.5 py-1 rounded border border-slate-200 font-mono text-[10.5px]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* B. TYPOGRAPHY */}
              {customizerTab === 'typography' && (
                <div className="space-y-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Font Family</label>
                    <select
                      value={draftTheme.fontFamily}
                      onChange={(e) =>
                        setDraftTheme((prev) => ({
                          ...prev,
                          fontFamily: e.target.value as InvoiceFontFamily
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                    >
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans (Clean Modern)</option>
                      <option value="Outfit">Outfit (Geometric Brand)</option>
                      <option value="Manrope">Manrope (Corporate Sans)</option>
                      <option value="DM Sans">DM Sans (Swiss Minimal)</option>
                      <option value="Playfair Display">Playfair Display (Luxury Serif)</option>
                      <option value="Cormorant Garamond">Cormorant Garamond (Atelier Editorial)</option>
                      <option value="JetBrains Mono">JetBrains Mono (Receipt / Ledger)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Body Font Size</label>
                      <select
                        value={draftTheme.fontSize}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            fontSize: e.target.value as InvoiceThemeConfig['fontSize']
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="xs">Compact (11px)</option>
                        <option value="sm">Standard (12px)</option>
                        <option value="md">Comfortable (13px)</option>
                        <option value="lg">Large (14px)</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Heading Size</label>
                      <select
                        value={draftTheme.headingSize}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            headingSize: e.target.value as InvoiceThemeConfig['headingSize']
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="sm">Small (16px)</option>
                        <option value="md">Medium (20px)</option>
                        <option value="lg">Large (24px)</option>
                        <option value="xl">Display (28px)</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Text Weight</label>
                      <select
                        value={draftTheme.textWeight}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            textWeight: e.target.value as InvoiceThemeConfig['textWeight']
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="normal">Regular (400)</option>
                        <option value="medium">Medium (500)</option>
                        <option value="semibold">Semibold (600)</option>
                        <option value="bold">Bold (700)</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Text Alignment</label>
                      <select
                        value={draftTheme.textAlignment}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            textAlignment: e.target.value as InvoiceThemeConfig['textAlignment']
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Invoice Heading Title
                    </label>
                    <input
                      type="text"
                      value={draftTheme.invoiceHeadingText || 'INVOICE'}
                      onChange={(e) =>
                        setDraftTheme((prev) => ({
                          ...prev,
                          invoiceHeadingText: e.target.value
                        }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                    />
                  </div>
                </div>
              )}

              {/* C. LAYOUT */}
              {customizerTab === 'layout' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Body Architecture
                      </label>
                      <select
                        value={draftTheme.bodyArchitecture}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            bodyArchitecture: e.target.value as InvoiceBodyArchitecture
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="standard">Standard Top Header</option>
                        <option value="left-brand-sidebar">Left Brand Sidebar</option>
                        <option value="top-kpi-cards">Top KPI Summary Cards</option>
                        <option value="gst-ledger">GST Tax Ledger</option>
                        <option value="boutique-editorial">Boutique Editorial</option>
                        <option value="compact-receipt">Compact Receipt</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Header Style</label>
                      <select
                        value={draftTheme.headerStyle}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            headerStyle: e.target.value as InvoiceHeaderStyle
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="split-editorial">Split Editorial</option>
                        <option value="solid-banner">Solid Banner</option>
                        <option value="gradient-banner">Gradient Banner</option>
                        <option value="top-accent-bar">Top Accent Bar</option>
                        <option value="centered-crest">Centered Crest</option>
                        <option value="left-accent-rail">Left Accent Rail</option>
                        <option value="double-rule">Double Rule</option>
                        <option value="minimal-clean">Minimal Clean</option>
                        <option value="framed-box">Framed Box</option>
                        <option value="corner-ribbon">Corner Ribbon</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Header Position</label>
                      <select
                        value={draftTheme.headerPosition}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            headerPosition: e.target.value as InvoiceHeaderPosition
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="split">Split Left &amp; Right</option>
                        <option value="top">Top Full Banner</option>
                        <option value="centered">Centered Crest</option>
                        <option value="left-rail">Left Sidebar Rail</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Logo Position</label>
                      <select
                        value={draftTheme.logoPosition}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            logoPosition: e.target.value as InvoiceLogoPosition
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="right">Right</option>
                        <option value="hidden">Hidden</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Title Position</label>
                      <select
                        value={draftTheme.titlePosition}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            titlePosition: e.target.value as InvoiceTitlePosition
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="right">Right</option>
                        <option value="left">Left</option>
                        <option value="center">Center</option>
                        <option value="below-header">Centered Below</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Customer Details
                      </label>
                      <select
                        value={draftTheme.customerPosition}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            customerPosition: e.target.value as InvoiceCustomerPosition
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="two-column">Two Columns</option>
                        <option value="stacked">Stacked</option>
                        <option value="boxed-grid">Boxed Grid</option>
                        <option value="right-highlight">Right Highlight</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Table Layout</label>
                      <select
                        value={draftTheme.tableLayout}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            tableLayout: e.target.value as InvoiceTableLayout
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="striped">Zebra Striped</option>
                        <option value="bordered">Grid Bordered</option>
                        <option value="clean-hairline">Clean Hairline</option>
                        <option value="card-rows">Floating Card Rows</option>
                        <option value="gst-detailed">GST Tax Columns</option>
                        <option value="solid-header">Solid Dark Header</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Payment Layout</label>
                      <select
                        value={draftTheme.paymentLayout}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            paymentLayout: e.target.value as InvoicePaymentLayout
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="two-col-box">Two Column Box</option>
                        <option value="inline-strip">Inline Strip</option>
                        <option value="right-card">Right Card</option>
                        <option value="bottom-panel">Bottom Panel</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Footer Layout</label>
                      <select
                        value={draftTheme.footerLayout}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            footerLayout: e.target.value as InvoiceFooterLayout
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="centered">Centered</option>
                        <option value="split-bars">Split Bar + Socials</option>
                        <option value="bordered-note">Bordered Note</option>
                        <option value="accent-strip">Accent Strip</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Signature Position
                      </label>
                      <select
                        value={draftTheme.signaturePosition}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            signaturePosition: e.target.value as InvoiceSignaturePosition
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="left">Left</option>
                        <option value="right">Right</option>
                        <option value="center">Center</option>
                        <option value="split-with-stamp">Left with Stamp</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Orientation</label>
                      <select
                        value={draftTheme.orientation}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            orientation: e.target.value as InvoiceOrientation
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="portrait">A4 Portrait</option>
                        <option value="landscape">A4 Landscape</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Corner Radius</label>
                      <select
                        value={draftTheme.borderRadius}
                        onChange={(e) =>
                          setDraftTheme((prev) => ({
                            ...prev,
                            borderRadius: e.target.value as InvoiceThemeConfig['borderRadius']
                          }))
                        }
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
                      >
                        <option value="0px">Sharp (0px)</option>
                        <option value="4px">Subtle (4px)</option>
                        <option value="10px">Rounded (10px)</option>
                        <option value="16px">Pill Box (16px)</option>
                      </select>
                    </div>
                  </div>

                  {/* Element Visibility Switches */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="font-bold text-slate-800">Visible Invoice Elements</div>
                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          ['showTaxGst', 'Show Tax / GST'],
                          ['showBankDetails', 'Show Bank Details'],
                          ['showUpiDetails', 'Show UPI Details'],
                          ['showSocialIcons', 'Show Social Icons'],
                          ['showTerms', 'Show Terms & Conditions']
                        ] as const
                      ).map(([field, label]) => (
                        <label
                          key={field}
                          className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(draftTheme[field])}
                            onChange={(e) =>
                              setDraftTheme((prev) => ({ ...prev, [field]: e.target.checked }))
                            }
                            className="rounded border-slate-300 text-[#2563EB]"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* D. BRANDING & PAYMENT */}
              {customizerTab === 'branding' && (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <img
                      src={brandLogo || STORE_INFO.logo}
                      alt="Business Logo"
                      className="w-12 h-12 rounded-lg object-contain bg-white border border-slate-200 p-1 shrink-0"
                    />
                    <label className="flex-1 px-3 py-2 rounded-lg border border-dashed border-slate-300 bg-white hover:border-[#2563EB] text-center font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
                      <Upload className="w-3.5 h-3.5 text-[#2563EB]" /> Upload Company Logo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => void handleLogoUpload(e)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Company Name</label>
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Owner Name</label>
                      <input
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Phone</label>
                      <input
                        type="text"
                        value={brandPhone}
                        onChange={(e) => setBrandPhone(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Email</label>
                      <input
                        type="email"
                        value={brandEmail}
                        onChange={(e) => setBrandEmail(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Website</label>
                      <input
                        type="text"
                        value={brandWebsite}
                        onChange={(e) => setBrandWebsite(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">
                        GSTIN (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. 10ABCDE1234F1Z5"
                        value={brandGst}
                        onChange={(e) => setBrandGst(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">
                        Default GST %
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={50}
                        value={defaultGstRate}
                        onChange={(e) => setDefaultGstRate(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-bold"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">UPI ID</label>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300 font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Bank Name</label>
                      <input
                        type="text"
                        placeholder="State Bank of India"
                        value={bankName}
                        onChange={(e) => setBankName(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">
                        Account No / IFSC
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          placeholder="A/C No"
                          value={bankAc}
                          onChange={(e) => setBankAc(e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-300 font-mono"
                        />
                        <input
                          type="text"
                          placeholder="IFSC"
                          value={bankIfsc}
                          onChange={(e) => setBankIfsc(e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-300 font-mono"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-0.5">Address</label>
                      <textarea
                        rows={2}
                        value={brandAddress}
                        onChange={(e) => setBrandAddress(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Instagram</label>
                      <input
                        type="text"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-0.5">Facebook / YouTube</label>
                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          placeholder="Facebook"
                          value={facebook}
                          onChange={(e) => setFacebook(e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-300"
                        />
                        <input
                          type="text"
                          placeholder="YouTube"
                          value={youtube}
                          onChange={(e) => setYoutube(e.target.value)}
                          className="w-full px-2 py-2 rounded-lg border border-slate-300"
                        />
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-0.5">
                        Terms &amp; Conditions
                      </label>
                      <textarea
                        rows={2}
                        value={terms}
                        onChange={(e) => setTerms(e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="font-bold text-slate-700 block mb-0.5">
                        Footer Tagline
                      </label>
                      <input
                        type="text"
                        value={footerNote}
                        onChange={(e) => setFooterNote(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg border border-slate-300"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isSavingTheme}
                    onClick={() => void handleSaveBrandingToStore()}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold inline-flex items-center justify-center gap-1.5"
                  >
                    <Save className="w-4 h-4" /> Save Branding &amp; Bank/UPI to Store Settings
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Sticky Customizer Actions */}
            <div className="p-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleDuplicateTheme(draftTheme)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-bold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" /> Duplicate
                </button>
                {draftTheme.isCustom && (
                  <button
                    type="button"
                    onClick={() => void deleteCustomInvoiceTheme(draftTheme.id)}
                    className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={isSavingTheme}
                onClick={() => void setDefaultInvoiceTheme(draftTheme)}
                className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white font-bold inline-flex items-center gap-1.5 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" /> Apply &amp; Set as Default
              </button>
            </div>
          </div>

          {/* Right Panel: Instant Live Preview */}
          <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="px-4 py-3 bg-[#0B1739] text-white flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-extrabold">Instant Live Preview</span>
                <select
                  value={previewOrderId}
                  onChange={(e) => setPreviewOrderId(e.target.value)}
                  className="bg-white/15 text-white rounded-lg px-2.5 py-1 text-[11px] font-semibold outline-hidden max-w-[190px]"
                >
                  <option value="SAMPLE" className="text-slate-900">
                    Sample Order (#KYG-STUDIO)
                  </option>
                  {orders.slice(0, 15).map((o) => (
                    <option key={o.id} value={o.id} className="text-slate-900">
                      {o.id} · {o.customerName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraftTheme((prev) => ({
                      ...prev,
                      orientation: prev.orientation === 'landscape' ? 'portrait' : 'landscape'
                    }))
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-bold"
                >
                  {draftTheme.orientation === 'landscape' ? 'A4 Landscape' : 'A4 Portrait'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void downloadInvoicePdf(previewOrder, storeSettings, draftSnapshot, {
                      theme: draftTheme,
                      orientation: draftTheme.orientation
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Test PDF
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-slate-100 overflow-x-auto flex justify-center">
              <ThemedInvoiceRenderer
                order={previewOrder}
                settings={draftSnapshot}
                theme={draftTheme}
                orientationOverride={draftTheme.orientation}
              />
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          FULL THEME PREVIEW MODAL
          ================================================================= */}
      {previewTheme && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto klassy-print-modal-shell">
          <style>{`@media print { @page { size: A4 ${previewOrientation}; margin: 8mm; } }`}</style>
          <div className="bg-slate-100 rounded-2xl max-w-5xl w-full border border-slate-300 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[94vh]">
            <div className="bg-[#0B1739] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 print:hidden shrink-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-sm">{previewTheme.name}</span>
                <span className="font-mono text-[10px] text-sky-300">{previewTheme.id}</span>

                <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPreviewOrientation('portrait')}
                    className={`px-2 py-1 rounded-md ${
                      previewOrientation === 'portrait'
                        ? 'bg-amber-400 text-[#0B1739]'
                        : 'text-slate-200'
                    }`}
                  >
                    Portrait
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewOrientation('landscape')}
                    className={`px-2 py-1 rounded-md ${
                      previewOrientation === 'landscape'
                        ? 'bg-amber-400 text-[#0B1739]'
                        : 'text-slate-200'
                    }`}
                  >
                    Landscape
                  </button>
                </div>

                <select
                  value={previewOrderId}
                  onChange={(e) => setPreviewOrderId(e.target.value)}
                  className="bg-white/15 text-white rounded-lg px-2 py-1 text-[11px] font-semibold outline-hidden max-w-[180px]"
                >
                  <option value="SAMPLE" className="text-slate-900">
                    Sample Order
                  </option>
                  {orders.slice(0, 15).map((o) => (
                    <option key={o.id} value={o.id} className="text-slate-900">
                      {o.id} · {o.customerName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = previewTheme;
                    setPreviewTheme(null);
                    openCustomizer(target);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold inline-flex items-center gap-1"
                >
                  <Sliders className="w-3.5 h-3.5" /> Customize
                </button>
                <button
                  type="button"
                  onClick={() => void setDefaultInvoiceTheme(previewTheme)}
                  className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Apply Theme
                </button>
                <button
                  type="button"
                  onClick={handlePrintModal}
                  className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> Print
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void downloadInvoicePdf(previewOrder, storeSettings, draftSnapshot, {
                      theme: previewTheme,
                      orientation: previewOrientation
                    })
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme(null)}
                  className="p-1.5 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 flex justify-center">
              <div id="klassy-print-sheet" className="w-full flex justify-center">
                <ThemedInvoiceRenderer
                  order={previewOrder}
                  settings={draftSnapshot}
                  theme={previewTheme}
                  orientationOverride={previewOrientation}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
