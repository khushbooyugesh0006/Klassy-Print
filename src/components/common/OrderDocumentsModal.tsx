import React, { useMemo, useState } from 'react';
import {
  X,
  Printer,
  Download,
  FileText,
  Truck,
  CheckCircle2,
  Phone,
  MapPin,
  Palette,
  SlidersHorizontal,
  Save
} from 'lucide-react';
import {
  DocumentSettingsSnapshot,
  InvoiceOrientation,
  InvoiceThemeConfig,
  Order,
  ShippingLabelFormat
} from '../../types';
import { useApp } from '../../context/AppContext';
import { STORE_INFO } from '../../data/mockData';
import { INVOICE_THEME_CATEGORIES } from '../../data/invoiceThemes';
import {
  downloadInvoicePdf,
  downloadShippingLabelPdf,
  getOrderInvoiceDate,
  getOrderInvoiceNumber,
  getOrderPaymentModeBadge,
  getOrderTotalQuantity,
  resolveOrderDocumentSettings,
  resolveOrderInvoiceTheme
} from '../../utils/documentPdf';
import {
  ThemedInvoiceRenderer,
  computeInvoiceDueDate
} from './ThemedInvoiceRenderer';

interface OrderDocumentsModalProps {
  order: Order;
  initialMode?: 'invoice' | 'label';
  allowedModes?: ('invoice' | 'label')[];
  overrideSettings?: Partial<DocumentSettingsSnapshot>;
  initialThemeOverride?: InvoiceThemeConfig;
  onClose: () => void;
}

export const OrderDocumentsModal: React.FC<OrderDocumentsModalProps> = ({
  order,
  initialMode = 'invoice',
  allowedModes = ['invoice', 'label'],
  overrideSettings,
  initialThemeOverride,
  onClose
}) => {
  const {
    storeSettings,
    customInvoiceThemes,
    allInvoiceThemes,
    isCloudAdminReady,
    updateOrderInvoiceDetails,
    recordRecentTheme
  } = useApp();

  const cfg = resolveOrderDocumentSettings(order, storeSettings, overrideSettings);

  const [docMode, setDocMode] = useState<'invoice' | 'label'>(
    allowedModes.includes(initialMode) ? initialMode : allowedModes[0] || 'invoice'
  );
  const [labelFormat, setLabelFormat] = useState<ShippingLabelFormat>(
    cfg.shippingLabelFormat || '4x6'
  );

  const initialResolvedTheme = useMemo(
    () => resolveOrderInvoiceTheme(order, storeSettings, customInvoiceThemes, initialThemeOverride),
    [order, storeSettings, customInvoiceThemes, initialThemeOverride]
  );

  const [selectedThemeId, setSelectedThemeId] = useState<string>(initialResolvedTheme.id);
  const [orientation, setOrientation] = useState<InvoiceOrientation>(
    initialResolvedTheme.orientation || 'portrait'
  );

  const [showEditPanel, setShowEditPanel] = useState(false);
  const [editInvoiceNo, setEditInvoiceNo] = useState(getOrderInvoiceNumber(order));
  const [editInvoiceDate, setEditInvoiceDate] = useState(getOrderInvoiceDate(order));
  const [editDueDate, setEditDueDate] = useState(
    computeInvoiceDueDate(getOrderInvoiceDate(order), order.dueDate)
  );
  const [editGstRate, setEditGstRate] = useState(
    String(order.gstRate ?? cfg.defaultGstRate ?? 0)
  );
  const [editNotes, setEditNotes] = useState(order.documentNotes || '');
  const [isSavingToOrder, setIsSavingToOrder] = useState(false);

  const activeTheme: InvoiceThemeConfig = useMemo(() => {
    if (initialThemeOverride && selectedThemeId === initialThemeOverride.id) {
      return initialThemeOverride;
    }
    if (
      order.invoiceThemeSnapshot &&
      selectedThemeId === order.invoiceThemeSnapshot.id
    ) {
      return order.invoiceThemeSnapshot;
    }
    return (
      allInvoiceThemes.find((t) => t.id === selectedThemeId) || initialResolvedTheme
    );
  }, [selectedThemeId, initialThemeOverride, order.invoiceThemeSnapshot, allInvoiceThemes, initialResolvedTheme]);

  const invoiceNo = editInvoiceNo || getOrderInvoiceNumber(order);
  const paymentMode = getOrderPaymentModeBadge(order);
  const totalQty = getOrderTotalQuantity(order);

  const handleThemeSelect = (themeId: string) => {
    setSelectedThemeId(themeId);
    const chosen = allInvoiceThemes.find((t) => t.id === themeId);
    if (chosen) {
      setOrientation(chosen.orientation || 'portrait');
      void recordRecentTheme(chosen.id);
    }
  };

  const handleSaveThemeToOrder = async () => {
    if (!isCloudAdminReady) return;
    setIsSavingToOrder(true);
    try {
      await updateOrderInvoiceDetails(order.id, {
        theme: { ...activeTheme, orientation },
        invoiceNumber: editInvoiceNo,
        invoiceDate: editInvoiceDate,
        dueDate: editDueDate,
        gstRate: Math.max(0, Math.min(50, Number(editGstRate) || 0)),
        documentNotes: editNotes
      });
    } finally {
      setIsSavingToOrder(false);
    }
  };

  const handlePrint = () => {
    document.body.classList.add('printing-klassy-doc');
    const cleanup = () => {
      document.body.classList.remove('printing-klassy-doc');
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1200);
  };

  const handleDownloadPdf = () => {
    if (docMode === 'invoice') {
      void downloadInvoicePdf(order, storeSettings, overrideSettings, {
        theme: activeTheme,
        orientation,
        invoiceNumber: editInvoiceNo,
        invoiceDate: editInvoiceDate,
        dueDate: editDueDate,
        gstRate: Math.max(0, Math.min(50, Number(editGstRate) || 0)),
        documentNotes: editNotes
      });
    } else {
      void downloadShippingLabelPdf(order, storeSettings, labelFormat, overrideSettings);
    }
  };

  const fullCustomerAddress = `${order.shippingAddress.houseAddress}, ${order.shippingAddress.villageTown}, ${order.shippingAddress.district}, ${order.shippingAddress.state}`;
  const favoriteIds = storeSettings.favoriteThemeIds || [];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto klassy-print-modal-shell">
      {docMode === 'invoice' && (
        <style>{`@media print { @page { size: A4 ${orientation}; margin: 8mm; } }`}</style>
      )}
      <div className="bg-slate-100 rounded-2xl max-w-5xl w-full border border-slate-300 shadow-2xl overflow-hidden my-auto flex flex-col max-h-[94vh]">
        {/* Toolbar (hidden during print) */}
        <div className="bg-[#0B1739] text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 print:hidden shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            {allowedModes.includes('invoice') && (
              <button
                type="button"
                onClick={() => setDocMode('invoice')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  docMode === 'invoice'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Invoice ({invoiceNo})</span>
              </button>
            )}

            {allowedModes.includes('label') && (
              <button
                type="button"
                onClick={() => setDocMode('label')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  docMode === 'label'
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Shipping Label</span>
              </button>
            )}

            {docMode === 'invoice' && (
              <>
                <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setOrientation('portrait')}
                    className={`px-2 py-1 rounded-md transition-colors ${
                      orientation === 'portrait' ? 'bg-amber-400 text-[#0B1739]' : 'text-slate-200'
                    }`}
                  >
                    Portrait
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrientation('landscape')}
                    className={`px-2 py-1 rounded-md transition-colors ${
                      orientation === 'landscape' ? 'bg-amber-400 text-[#0B1739]' : 'text-slate-200'
                    }`}
                  >
                    Landscape
                  </button>
                </div>

                {isCloudAdminReady && (
                  <>
                    <div className="inline-flex items-center gap-1.5 bg-white/10 rounded-lg px-2 py-1 text-[11px]">
                      <Palette className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                      <select
                        value={selectedThemeId}
                        onChange={(e) => handleThemeSelect(e.target.value)}
                        className="bg-transparent text-white font-semibold outline-hidden max-w-[180px] cursor-pointer"
                        aria-label="Select invoice theme"
                      >
                        {customInvoiceThemes.length > 0 && (
                          <optgroup label="Custom Saved Themes" className="text-slate-900">
                            {customInvoiceThemes.map((t) => (
                              <option key={t.id} value={t.id}>
                                ★ {t.name}
                              </option>
                            ))}
                          </optgroup>
                        )}
                        {favoriteIds.length > 0 && (
                          <optgroup label="Favorites" className="text-slate-900">
                            {allInvoiceThemes
                              .filter((t) => favoriteIds.includes(t.id) && !t.isCustom)
                              .map((t) => (
                                <option key={`fav-${t.id}`} value={t.id}>
                                  ♥ {t.name}
                                </option>
                              ))}
                          </optgroup>
                        )}
                        {INVOICE_THEME_CATEGORIES.map((cat) => (
                          <optgroup
                            key={cat.category}
                            label={`${cat.category} (${cat.count})`}
                            className="text-slate-900"
                          >
                            {allInvoiceThemes
                              .filter((t) => !t.isCustom && t.category === cat.category)
                              .map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name}
                                </option>
                              ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowEditPanel((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                        showEditPanel
                          ? 'bg-amber-400 text-[#0B1739]'
                          : 'bg-white/10 hover:bg-white/20 text-white'
                      }`}
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>Edit Invoice</span>
                    </button>
                  </>
                )}
              </>
            )}

            {docMode === 'label' && (
              <div className="flex items-center bg-white/10 rounded-lg p-0.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setLabelFormat('4x6')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    labelFormat === '4x6' ? 'bg-amber-400 text-[#0B1739]' : 'text-slate-200'
                  }`}
                >
                  4×6 Thermal
                </button>
                <button
                  type="button"
                  onClick={() => setLabelFormat('A4')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    labelFormat === 'A4' ? 'bg-amber-400 text-[#0B1739]' : 'text-slate-200'
                  }`}
                >
                  A4 Paper
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {docMode === 'invoice' && isCloudAdminReady && (
              <button
                type="button"
                disabled={isSavingToOrder}
                onClick={handleSaveThemeToOrder}
                className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-[#0B1739] text-xs font-extrabold inline-flex items-center gap-1 whitespace-nowrap"
                title="Save selected theme & edits only to this order without affecting older invoices"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingToOrder ? 'Saving...' : 'Apply to Order'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 text-slate-300 hover:text-white"
              aria-label="Close document preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Optional Admin Dynamic Invoice Fields Drawer */}
        {docMode === 'invoice' && isCloudAdminReady && showEditPanel && (
          <div className="bg-white border-b border-slate-200 px-4 py-3 grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs print:hidden shrink-0">
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                Invoice Number
              </label>
              <input
                type="text"
                value={editInvoiceNo}
                onChange={(e) => setEditInvoiceNo(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                Invoice Date
              </label>
              <input
                type="date"
                value={editInvoiceDate}
                onChange={(e) => setEditInvoiceDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                Due Date
              </label>
              <input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-semibold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                GST / Tax (%)
              </label>
              <input
                type="number"
                min={0}
                max={50}
                value={editGstRate}
                onChange={(e) => setEditGstRate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-bold tabular-nums"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="text-[10px] font-bold text-slate-500 block mb-0.5">
                Invoice Notes
              </label>
              <input
                type="text"
                placeholder="Optional note..."
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300"
              />
            </div>
          </div>
        )}

        {/* Document Preview Area */}
        <div className="p-3 sm:p-6 overflow-y-auto flex-1 flex justify-center">
          <div id="klassy-print-sheet" className="w-full flex justify-center">
            {docMode === 'invoice' ? (
              <ThemedInvoiceRenderer
                order={order}
                settings={cfg}
                theme={activeTheme}
                orientationOverride={orientation}
                edits={{
                  invoiceNumber: editInvoiceNo,
                  invoiceDate: editInvoiceDate,
                  dueDate: editDueDate,
                  gstRate: Math.max(0, Math.min(50, Number(editGstRate) || 0)),
                  documentNotes: editNotes
                }}
              />
            ) : (
              /* =======================================================
                 SHIPPING LABEL TEMPLATE (A4 OR 4x6 THERMAL)
                 ======================================================= */
              <div
                className={`bg-white border-2 border-slate-900 text-slate-950 shadow-sm overflow-hidden ${
                  labelFormat === '4x6'
                    ? 'w-full max-w-[384px]'
                    : 'w-full max-w-[740px]'
                }`}
              >
                {/* Header */}
                <div className="bg-[#0f172a] text-white p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={cfg.businessLogo || STORE_INFO.logo}
                      alt={cfg.businessName}
                      className="w-10 h-10 rounded bg-white object-contain p-0.5 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-black text-sm sm:text-base tracking-tight truncate">
                        {cfg.businessName}
                      </div>
                      <div className="text-[10px] text-sky-300 font-bold uppercase tracking-wider">
                        Shipping Label • {labelFormat === '4x6' ? '4×6" Thermal' : 'A4 Sheet'}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1.5 rounded font-black text-xs sm:text-sm tracking-wide shrink-0 ${
                      paymentMode === 'COD'
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-emerald-500 text-white'
                    }`}
                  >
                    {paymentMode}
                  </span>
                </div>

                {/* Order ID + Payment Collect Row */}
                <div className="grid grid-cols-2 border-b-2 border-slate-900 bg-slate-50">
                  <div className="p-3 border-r border-slate-300">
                    <div className="text-[10px] font-bold uppercase text-slate-500">Order ID</div>
                    <div className="font-mono font-black text-sm sm:text-base text-slate-950">
                      {order.id}
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Inv: {invoiceNo}
                    </div>
                  </div>
                  <div className="p-3 text-right">
                    <div className="text-[10px] font-bold uppercase text-slate-500">
                      Payment Mode: {paymentMode}
                    </div>
                    {paymentMode === 'COD' ? (
                      <div className="font-black text-base sm:text-lg text-amber-700 tabular-nums">
                        Collect ₹{order.total.toLocaleString('en-IN')}
                      </div>
                    ) : (
                      <div className="font-black text-xs sm:text-sm text-emerald-700 inline-flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-4 h-4" /> PREPAID — ₹0 DUE
                      </div>
                    )}
                  </div>
                </div>

                {/* TO / CUSTOMER */}
                <div className="p-3.5 border-b-2 border-slate-900 space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-[#2563EB] flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> TO / CUSTOMER
                  </div>
                  <div className="font-black text-base sm:text-lg text-slate-950 leading-tight">
                    {order.customerName}
                  </div>
                  <div className="font-bold text-xs sm:text-sm text-slate-800 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    <span>+91 {order.customerMobile}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 leading-snug">
                    {fullCustomerAddress}
                  </p>
                  <div className="pt-1">
                    <span className="inline-block px-2.5 py-1 bg-slate-900 text-white font-mono font-black text-xs sm:text-sm tracking-widest">
                      PIN CODE: {order.shippingAddress.pinCode}
                    </span>
                  </div>
                </div>

                {/* PRODUCT & PACKAGE QUANTITY */}
                <div className="p-3 border-b-2 border-slate-900 bg-slate-50/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between font-extrabold text-slate-900">
                    <span>Package Quantity: {totalQty} {totalQty === 1 ? 'Unit' : 'Units'}</span>
                    <span className="font-mono text-[11px]">{order.date}</span>
                  </div>
                  <div className="text-slate-700 font-medium">
                    <strong>Product(s):</strong>{' '}
                    {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                  </div>
                </div>

                {/* FROM / SELLER */}
                <div className="p-3.5 border-b-2 border-slate-900 flex items-start justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                      FROM / SELLER
                    </div>
                    <div className="font-black text-sm text-slate-950">{cfg.businessName}</div>
                    <div className="font-bold text-slate-800">Owner: {cfg.ownerName}</div>
                    <div className="text-slate-700 leading-snug max-w-md">
                      {cfg.warehouseAddress}
                    </div>
                    <div className="font-bold text-slate-900">Mobile: {cfg.mobileNumber}</div>
                  </div>
                  {cfg.stampImage && (
                    <img
                      src={cfg.stampImage}
                      alt="Seller Stamp"
                      className="w-16 h-16 object-contain border border-slate-200 rounded p-0.5 shrink-0"
                    />
                  )}
                </div>

                {/* SIGNATURE BOXES */}
                <div className="grid grid-cols-2 divide-x-2 divide-slate-900 min-h-[76px]">
                  <div className="p-2.5 flex flex-col justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-700">
                      Customer Signature Box
                    </span>
                    <span className="text-[9px] text-slate-400">
                      Signature &amp; Date of Receipt
                    </span>
                  </div>
                  <div className="p-2.5 flex flex-col justify-between">
                    <span className="text-[10px] font-black uppercase text-slate-700">
                      Delivery Person Signature Box
                    </span>
                    <span className="text-[9px] text-slate-400">
                      Courier Agent Name &amp; Sign
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
