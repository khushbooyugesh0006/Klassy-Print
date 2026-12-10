import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Truck,
  Search,
  Save,
  Eye,
  Upload,
  Trash2,
  CheckCircle2,
  IndianRupee,
  Settings2,
  Stamp,
  PenTool,
  Palette
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  DocumentSettingsSnapshot,
  InvoiceDesign,
  Order,
  ShippingLabelDesign,
  ShippingLabelFormat
} from '../../types';
import { STORE_INFO } from '../../data/mockData';
import { compressImageFile, formatINR } from '../../utils/adminHelpers';
import {
  DEFAULT_INVOICE_FOOTER,
  downloadInvoicePdf,
  downloadShippingLabelPdf,
  getOrderInvoiceDate,
  getOrderInvoiceNumber,
  getOrderPaymentModeBadge,
  getOrderTotalQuantity
} from '../../utils/documentPdf';
import { OrderDocumentsModal } from '../common/OrderDocumentsModal';

/* =========================================================================
   1. ADMIN INVOICE & SHIPPING LABEL MANAGEMENT VIEW
   ========================================================================= */
export const AdminInvoicesView: React.FC<{
  globalSearch?: string;
  onOpenThemeStudio?: () => void;
}> = ({ globalSearch = '', onOpenThemeStudio }) => {
  const { orders, storeSettings, activeDefaultTheme, allInvoiceThemes } = useApp();
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState<'ALL' | 'COD' | 'PREPAID'>('ALL');
  const [docModal, setDocModal] = useState<{
    order: Order;
    mode: 'invoice' | 'label';
  } | null>(null);

  const effectiveQuery = (search || globalSearch).trim().toLowerCase();

  const filtered = orders.filter((o) => {
    const invNo = getOrderInvoiceNumber(o).toLowerCase();
    const payBadge = getOrderPaymentModeBadge(o);
    const matchesMode = modeFilter === 'ALL' || payBadge === modeFilter;
    const matchesSearch =
      !effectiveQuery ||
      invNo.includes(effectiveQuery) ||
      o.id.toLowerCase().includes(effectiveQuery) ||
      o.customerName.toLowerCase().includes(effectiveQuery) ||
      o.customerMobile.includes(effectiveQuery);
    return matchesMode && matchesSearch;
  });

  const prepaidCount = orders.filter((o) => getOrderPaymentModeBadge(o) === 'PREPAID').length;
  const codCount = orders.filter((o) => getOrderPaymentModeBadge(o) === 'COD').length;
  const totalInvoicedAmount = orders
    .filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned')
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Invoice &amp; Shipping Label Center
          </h2>
          <p className="text-xs text-slate-500">
            Auto-generated invoices &amp; A4 / 4×6 inch thermal shipping labels for all orders
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          {onOpenThemeStudio && (
            <button
              type="button"
              onClick={onOpenThemeStudio}
              className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] inline-flex items-center gap-1.5 border border-blue-200"
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Theme Studio ({allInvoiceThemes.length}) · Active: {activeDefaultTheme.name}</span>
            </button>
          )}
          {(['ALL', 'PREPAID', 'COD'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setModeFilter(m)}
              className={`px-3 py-1.5 rounded-xl transition-colors ${
                modeFilter === m
                  ? 'bg-[#0B1739] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500">Total Invoices</div>
          <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{orders.length}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500">Prepaid Orders</div>
          <div className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">{prepaidCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500">COD Orders</div>
          <div className="text-2xl font-black text-amber-600 mt-1 tabular-nums">{codCount}</div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="text-[11px] font-bold text-slate-500">Total Invoiced Sales</div>
          <div className="text-2xl font-black text-[#2563EB] mt-1 tabular-nums">
            {formatINR(totalInvoicedAmount)}
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Invoice Number (INV-KYG-...), Order ID, Customer Name, or Mobile..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-[#2563EB] outline-hidden"
          />
        </div>
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-3 px-4">Invoice No / Date</th>
                <th className="py-3 px-3">Order ID</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Qty &amp; Items</th>
                <th className="py-3 px-3">Grand Total</th>
                <th className="py-3 px-3">Payment Mode</th>
                <th className="py-3 px-4 text-right">Invoice &amp; Label Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-500">
                    <FileText className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No invoices match your search</p>
                  </td>
                </tr>
              ) : (
                filtered.map((o) => {
                  const invNo = getOrderInvoiceNumber(o);
                  const invDate = getOrderInvoiceDate(o);
                  const payMode = getOrderPaymentModeBadge(o);
                  const totalQty = getOrderTotalQuantity(o);

                  return (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-mono font-black text-slate-900">{invNo}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums">{invDate}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-mono font-bold text-[#2563EB]">{o.id}</div>
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900">{o.customerName}</div>
                        <div className="text-[11px] text-slate-500">+91 {o.customerMobile}</div>
                      </td>
                      <td className="py-3 px-3 max-w-[200px]">
                        <div className="font-bold text-slate-800">{totalQty} Units</div>
                        <div className="truncate text-[11px] text-slate-500">
                          {o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-extrabold text-slate-900 tabular-nums">
                        {formatINR(o.total)}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-black ${
                            payMode === 'PREPAID'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {payMode}
                        </span>
                        <div className="text-[10px] text-slate-500 mt-0.5">{o.paymentMethod}</div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setDocModal({ order: o, mode: 'invoice' })}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563EB] font-bold inline-flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" /> Invoice
                          </button>
                          <button
                            type="button"
                            onClick={() => downloadInvoicePdf(o, storeSettings)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold inline-flex items-center gap-1"
                            title="Download Invoice PDF"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                          <button
                            type="button"
                            onClick={() => setDocModal({ order: o, mode: 'label' })}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold inline-flex items-center gap-1"
                          >
                            <Truck className="w-3.5 h-3.5" /> Label
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadShippingLabelPdf(
                                o,
                                storeSettings,
                                storeSettings.shippingLabelFormat || '4x6'
                              )
                            }
                            className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold inline-flex items-center gap-1"
                            title={`Download ${storeSettings.shippingLabelFormat || '4x6'} Shipping Label PDF`}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{storeSettings.shippingLabelFormat || '4x6'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {docModal && (
        <OrderDocumentsModal
          order={docModal.order}
          initialMode={docModal.mode}
          allowedModes={['invoice', 'label']}
          onClose={() => setDocModal(null)}
        />
      )}
    </div>
  );
};

/* =========================================================================
   2. ADMIN SHIPPING & INVOICE SETTINGS VIEW (WITH LIVE PREVIEW)
   ========================================================================= */
export const AdminShippingInvoiceSettingsView: React.FC<{
  onOpenThemeStudio?: () => void;
}> = ({ onOpenThemeStudio }) => {
  const { storeSettings, updateStoreSettings, orders, addToast, activeDefaultTheme, allInvoiceThemes } = useApp();

  const [ownerName, setOwnerName] = useState(storeSettings.ownerName || STORE_INFO.owner);
  const [businessName, setBusinessName] = useState(storeSettings.businessName || STORE_INFO.name);
  const [businessLogo, setBusinessLogo] = useState(
    storeSettings.businessLogo || STORE_INFO.logo
  );
  const [warehouseAddress, setWarehouseAddress] = useState(
    storeSettings.warehouseAddress || storeSettings.storeAddress || STORE_INFO.address
  );
  const [mobileNumber, setMobileNumber] = useState(storeSettings.storePhone || STORE_INFO.phone);
  const [whatsappNumber, setWhatsappNumber] = useState(
    storeSettings.whatsappNumber || STORE_INFO.whatsapp
  );
  const [invoiceDesign, setInvoiceDesign] = useState<InvoiceDesign>(
    storeSettings.invoiceDesign || 'classic'
  );
  const [shippingLabelDesign, setShippingLabelDesign] = useState<ShippingLabelDesign>(
    storeSettings.shippingLabelDesign || 'standard'
  );
  const [shippingLabelFormat, setShippingLabelFormat] = useState<ShippingLabelFormat>(
    storeSettings.shippingLabelFormat || '4x6'
  );
  const [signatureImage, setSignatureImage] = useState(storeSettings.signatureImage || '');
  const [stampImage, setStampImage] = useState(storeSettings.stampImage || '');
  const [freeShippingThreshold, setFreeShippingThreshold] = useState(
    String(storeSettings.freeShippingThreshold ?? 499)
  );
  const [defaultShippingFee, setDefaultShippingFee] = useState(
    String(storeSettings.defaultShippingFee ?? 49)
  );
  const [invoiceFooter, setInvoiceFooter] = useState(
    storeSettings.invoiceFooter || DEFAULT_INVOICE_FOOTER
  );

  const [isSaving, setIsSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState<'invoice' | 'label' | null>(null);

  useEffect(() => {
    setOwnerName(storeSettings.ownerName || STORE_INFO.owner);
    setBusinessName(storeSettings.businessName || STORE_INFO.name);
    setBusinessLogo(storeSettings.businessLogo || STORE_INFO.logo);
    setWarehouseAddress(
      storeSettings.warehouseAddress || storeSettings.storeAddress || STORE_INFO.address
    );
    setMobileNumber(storeSettings.storePhone || STORE_INFO.phone);
    setWhatsappNumber(storeSettings.whatsappNumber || STORE_INFO.whatsapp);
    setInvoiceDesign(storeSettings.invoiceDesign || 'classic');
    setShippingLabelDesign(storeSettings.shippingLabelDesign || 'standard');
    setShippingLabelFormat(storeSettings.shippingLabelFormat || '4x6');
    setSignatureImage(storeSettings.signatureImage || '');
    setStampImage(storeSettings.stampImage || '');
    setFreeShippingThreshold(String(storeSettings.freeShippingThreshold ?? 499));
    setDefaultShippingFee(String(storeSettings.defaultShippingFee ?? 49));
    setInvoiceFooter(storeSettings.invoiceFooter || DEFAULT_INVOICE_FOOTER);
  }, [storeSettings]);

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (val: string) => void,
    label: string
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 450, 0.82, 85000);
      setter(compressed);
      addToast(`${label} ready! Click "Save Changes" to apply permanently.`, 'info');
    } catch (err) {
      addToast(err instanceof Error ? err.message : `Failed to process ${label}.`, 'error');
    } finally {
      e.target.value = '';
    }
  };

  const draftSnapshot: Partial<DocumentSettingsSnapshot> = {
    ownerName: ownerName.trim() || STORE_INFO.owner,
    businessName: businessName.trim() || STORE_INFO.name,
    businessLogo: businessLogo || STORE_INFO.logo,
    warehouseAddress: warehouseAddress.trim() || STORE_INFO.address,
    mobileNumber: mobileNumber.trim() || STORE_INFO.phone,
    whatsappNumber: whatsappNumber.trim() || STORE_INFO.whatsapp,
    invoiceDesign,
    shippingLabelDesign,
    shippingLabelFormat,
    signatureImage: signatureImage || undefined,
    stampImage: stampImage || undefined,
    invoiceFooter: invoiceFooter.trim() || DEFAULT_INVOICE_FOOTER
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateStoreSettings({
        ownerName: ownerName.trim() || STORE_INFO.owner,
        businessName: businessName.trim() || STORE_INFO.name,
        businessLogo: businessLogo || STORE_INFO.logo,
        warehouseAddress: warehouseAddress.trim() || STORE_INFO.address,
        storeAddress: warehouseAddress.trim() || storeSettings.storeAddress || STORE_INFO.address,
        storePhone: mobileNumber.trim() || STORE_INFO.phone,
        whatsappNumber: whatsappNumber.trim() || STORE_INFO.whatsapp,
        invoiceDesign,
        shippingLabelDesign,
        shippingLabelFormat,
        signatureImage: signatureImage || '',
        stampImage: stampImage || '',
        freeShippingThreshold: Math.max(0, Number(freeShippingThreshold) || 0),
        defaultShippingFee: Math.max(0, Number(defaultShippingFee) || 0),
        invoiceFooter: invoiceFooter.trim() || DEFAULT_INVOICE_FOOTER
      });
    } finally {
      setIsSaving(false);
    }
  };

  const previewOrder: Order = orders[0] || {
    id: 'KYG-SAMPLE-802219',
    date: new Date().toISOString().split('T')[0],
    invoiceNumber: 'INV-KYG-SAMPLE-802219',
    invoiceDate: new Date().toISOString().split('T')[0],
    customerName: 'Rahul Kumar',
    customerMobile: '9905542661',
    shippingAddress: {
      fullName: 'Rahul Kumar',
      mobile: '9905542661',
      houseAddress: 'Near Main Chowk, Ward 4',
      villageTown: 'Rajpur',
      district: 'Rohtas',
      state: 'Bihar',
      pinCode: '802219',
      deliveryType: 'delivery'
    },
    items: [
      {
        productId: 'sample-mug',
        name: 'Custom Magic Photo Mug (Black Gloss)',
        price: 299,
        quantity: 2,
        image: '',
        customization: { customText: 'Happy Birthday' }
      }
    ],
    subtotal: 598,
    discount: 0,
    shipping: 0,
    total: 598,
    status: 'Confirmed',
    paymentMethod: 'COD',
    paymentStatus: 'Pending'
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 text-xs">
      {/* Header + Action Buttons */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
            <Settings2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Shipping &amp; Invoice Settings
            </h2>
            <p className="text-xs text-slate-500">
              Changes save to Firestore and apply automatically to all future invoices &amp; shipping labels
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode('invoice')}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold inline-flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4 text-[#2563EB]" /> Preview Invoice
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('label')}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold inline-flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4 text-emerald-600" /> Preview Shipping Label
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white font-bold inline-flex items-center gap-1.5 shadow-xs"
          >
            <Save className="w-4 h-4" /> {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Business & Address Details */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              1. Business, Owner &amp; Warehouse Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Owner Name *</label>
                <input
                  type="text"
                  required
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 15))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value.replace(/\D/g, '').slice(0, 15))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">
                  Warehouse / Seller Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={warehouseAddress}
                  onChange={(e) => setWarehouseAddress(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-medium"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              2. Invoice &amp; Shipping Label Design
            </h3>

            <div className="space-y-3">
              {onOpenThemeStudio && (
                <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-wider text-[#2563EB]">
                      Invoice Theme Studio Active Default
                    </div>
                    <div className="font-extrabold text-slate-900">
                      {activeDefaultTheme.name} ({activeDefaultTheme.category})
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenThemeStudio}
                    className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5"
                  >
                    <Palette className="w-3.5 h-3.5" /> Browse All {allInvoiceThemes.length} Themes
                  </button>
                </div>
              )}

              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Legacy Invoice Design Fallback</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: 'classic', label: 'Classic Blue', desc: 'Clean formal header' },
                      { id: 'modern', label: 'Modern Navy', desc: 'Dark executive banner' },
                      { id: 'minimal', label: 'Minimal Light', desc: 'Ink-saving crisp print' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setInvoiceDesign(opt.id)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        invoiceDesign === opt.id
                          ? 'border-[#2563EB] bg-blue-50/50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-extrabold text-slate-900 flex items-center justify-between">
                        <span>{opt.label}</span>
                        {invoiceDesign === opt.id && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Shipping Label Design
                  </label>
                  <select
                    value={shippingLabelDesign}
                    onChange={(e) =>
                      setShippingLabelDesign(e.target.value as ShippingLabelDesign)
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                  >
                    <option value="standard">Standard Courier Label</option>
                    <option value="compact">Compact Box Sticker</option>
                    <option value="thermal-bold">Thermal Bold High-Contrast</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Default Printer Format
                  </label>
                  <select
                    value={shippingLabelFormat}
                    onChange={(e) =>
                      setShippingLabelFormat(e.target.value as ShippingLabelFormat)
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                  >
                    <option value="4x6">4 × 6 inch Thermal Printer</option>
                    <option value="A4">A4 Full Sheet Paper</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <div>
                  <label className="font-bold text-slate-700 block mb-1 flex items-center gap-1">
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-600" /> Free Shipping Above (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={freeShippingThreshold}
                    onChange={(e) => setFreeShippingThreshold(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Standard Shipping Charges (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={defaultShippingFee}
                    onChange={(e) => setDefaultShippingFee(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Invoice Footer Note</label>
                <textarea
                  rows={2}
                  value={invoiceFooter}
                  onChange={(e) => setInvoiceFooter(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Business Logo, Signature & Stamp Uploads */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">
              3. Branding Assets (Logo, Signature &amp; Stamp)
            </h3>

            {/* Business Logo */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Business Logo</span>
                {businessLogo && businessLogo !== STORE_INFO.logo && (
                  <button
                    type="button"
                    onClick={() => setBusinessLogo(STORE_INFO.logo)}
                    className="text-rose-600 hover:underline font-bold inline-flex items-center gap-1 text-[11px]"
                  >
                    <Trash2 className="w-3 h-3" /> Reset Default
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <img
                  src={businessLogo || STORE_INFO.logo}
                  alt="Business Logo"
                  className="w-14 h-14 rounded-xl object-contain bg-white border border-slate-200 p-1 shrink-0"
                />
                <label className="flex-1 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-white hover:border-[#2563EB] text-center font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#2563EB]" />
                  <span>Upload Business Logo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e, setBusinessLogo, 'Business Logo')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Signature Image */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <PenTool className="w-3.5 h-3.5 text-[#2563EB]" /> Signature Image
                </span>
                {signatureImage && (
                  <button
                    type="button"
                    onClick={() => setSignatureImage('')}
                    className="text-rose-600 hover:underline font-bold inline-flex items-center gap-1 text-[11px]"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                {signatureImage ? (
                  <img
                    src={signatureImage}
                    alt="Authorized Signature"
                    className="w-24 h-12 rounded-xl object-contain bg-white border border-slate-200 p-1"
                  />
                ) : (
                  <div className="w-24 h-12 rounded-xl bg-white border border-slate-200 text-slate-400 text-[10px] flex items-center justify-center">
                    No Signature
                  </div>
                )}
                <label className="flex-1 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-white hover:border-[#2563EB] text-center font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#2563EB]" />
                  <span>Upload Signature</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e, setSignatureImage, 'Signature Image')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Stamp Image */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Stamp className="w-3.5 h-3.5 text-indigo-600" /> Stamp / Seal Image
                </span>
                {stampImage && (
                  <button
                    type="button"
                    onClick={() => setStampImage('')}
                    className="text-rose-600 hover:underline font-bold inline-flex items-center gap-1 text-[11px]"
                  >
                    <Trash2 className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                {stampImage ? (
                  <img
                    src={stampImage}
                    alt="Business Stamp"
                    className="w-14 h-14 rounded-xl object-contain bg-white border border-slate-200 p-1"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 text-slate-400 text-[10px] flex items-center justify-center">
                    No Stamp
                  </div>
                )}
                <label className="flex-1 px-3 py-2.5 rounded-xl border border-dashed border-slate-300 bg-white hover:border-[#2563EB] text-center font-bold cursor-pointer inline-flex items-center justify-center gap-1.5">
                  <Upload className="w-4 h-4 text-indigo-600" />
                  <span>Upload Stamp Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload(e, setStampImage, 'Stamp Image')}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-slate-700 leading-relaxed">
              <strong>Live Application:</strong> Saving these details updates all customer Invoices, PDFs, and Shipping Labels immediately while preserving prior historical snapshots on older orders.
            </div>
          </div>
        </div>
      </div>

      {previewMode && (
        <OrderDocumentsModal
          order={previewOrder}
          initialMode={previewMode}
          allowedModes={['invoice', 'label']}
          overrideSettings={draftSnapshot}
          onClose={() => setPreviewMode(null)}
        />
      )}
    </form>
  );
};
