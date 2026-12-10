import React, { useState, useEffect } from 'react';
import {
  Tag,
  Plus,
  Trash2,
  Star,
  Check,
  X,
  Download,
  Globe,
  Settings as SettingsIcon,
  ShieldCheck,
  Edit,
  Database,
  Save,
  MessageSquare
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { HeroBanner } from '../../types';
import {
  DateRangePreset,
  compressImageFile,
  computeOrderProfit,
  downloadCsvFile,
  filterOrdersByRange,
  formatINR
} from '../../utils/adminHelpers';

/* =========================================================================
   1. OFFERS & COUPONS VIEW
   ========================================================================= */
export const AdminCouponsView: React.FC = () => {
  const { coupons, addCoupon, toggleCouponStatus, deleteCoupon, addToast } = useApp();
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('15');
  const [minOrder, setMinOrder] = useState('499');
  const [expiresAt, setExpiresAt] = useState('2026-12-31');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) {
      addToast('Coupon code is required.', 'error');
      return;
    }
    const ok = await addCoupon({
      code: code.trim().toUpperCase(),
      discountPercentage: Number(discount) || 10,
      minOrderValue: Number(minOrder) || 0,
      minOrderAmount: Number(minOrder) || 0,
      description: description.trim() || `${discount}% discount on orders above ₹${minOrder}`,
      isActive: true,
      expiresAt
    });
    if (ok) {
      setCode('');
      setDescription('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <h2 className="text-lg font-extrabold text-slate-900 mb-1">Offers & Discount Coupons</h2>
        <p className="text-xs text-slate-500 mb-4">
          Create promo codes applied automatically in Checkout & Offers page
        </p>

        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-6 gap-3 text-xs items-end">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Code *</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="DIWALI20"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold uppercase"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Discount %</label>
            <input
              type="number"
              min={1}
              max={95}
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Min Order (₹)</label>
            <input
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 tabular-nums"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Expiry Date</label>
            <input
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Festival gift offer"
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Create
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {coupons.map((cp) => {
          const active = cp.isActive !== false;
          return (
            <div
              key={cp.id || cp.code}
              className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-mono font-black text-sm">
                    <Tag className="w-3.5 h-3.5" /> {cp.code}
                  </span>
                  <p className="text-xs text-slate-600 mt-2">{cp.description}</p>
                </div>
                <span className="text-xl font-black text-emerald-600 tabular-nums">
                  {cp.discountPercentage}% OFF
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px]">
                <span className="text-slate-500 tabular-nums">
                  Min {formatINR(cp.minOrderValue ?? cp.minOrderAmount ?? 0)} • Exp:{' '}
                  {cp.expiresAt || 'Open'}
                </span>
                <div className="flex items-center gap-1.5">
                  {cp.id && (
                    <button
                      type="button"
                      onClick={() => void toggleCouponStatus(cp.id!, !active)}
                      className={`px-2 py-1 rounded-lg font-bold ${
                        active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {active ? 'Active' : 'Paused'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void deleteCoupon(cp.id || cp.code)}
                    className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* =========================================================================
   2. REVIEWS & RATINGS MODERATION VIEW
   ========================================================================= */
export const AdminReviewsView: React.FC = () => {
  const { reviews, products, submitReview, updateReviewStatus, deleteReview, addToast } = useApp();
  const [filter, setFilter] = useState<'all' | 'Pending' | 'Approved' | 'Hidden'>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Manual Verified Review Form
  const [prodId, setProdId] = useState(products[0]?.id || 'store-general');
  const [custName, setCustName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : '0.0';

  const visible = reviews.filter((r) => filter === 'all' || r.status === filter);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName.trim() || !comment.trim()) {
      addToast('Customer Name and Review Comment required.', 'error');
      return;
    }
    const prod = products.find((p) => p.id === prodId);
    const ok = await submitReview({
      productId: prod?.id || 'store-general',
      productName: prod?.name || 'Klassy Print Custom Gift',
      customerName: custName.trim(),
      rating,
      comment: comment.trim(),
      status: 'Approved'
    });
    if (ok) {
      setCustName('');
      setComment('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Total Reviews</span>
          <p className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{reviews.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Average Rating</span>
          <p className="text-2xl font-black text-amber-500 mt-1 tabular-nums flex items-center gap-1.5">
            {avgRating} <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Pending Moderation</span>
          <p className="text-2xl font-black text-[#2563EB] mt-1 tabular-nums">
            {reviews.filter((r) => r.status === 'Pending').length}
          </p>
        </div>
      </div>

      {/* Add Verified Customer Review */}
      <form
        onSubmit={handleAddReview}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3 text-xs"
      >
        <h3 className="font-extrabold text-slate-900 text-sm">Record Customer Review</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={prodId}
            onChange={(e) => setProdId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-semibold"
          >
            <option value="store-general">General Store Review</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            required
            value={custName}
            onChange={(e) => setCustName(e.target.value)}
            placeholder="Customer Name"
            className="px-3 py-2 rounded-xl border border-slate-300"
          />
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-300 bg-white font-bold"
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} Stars
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#2563EB] text-white font-bold"
          >
            Publish Review
          </button>
        </div>
        <input
          type="text"
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write customer feedback..."
          className="w-full px-3 py-2 rounded-xl border border-slate-300"
        />
      </form>

      {/* Filter & List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold">
          {(['all', 'Pending', 'Approved', 'Hidden'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl capitalize ${
                filter === st ? 'bg-[#0B1739] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="py-12 text-center text-slate-500 text-xs">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            No reviews in this filter yet.
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((rev) => (
              <div
                key={rev.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-extrabold text-slate-900">{rev.customerName}</span>
                    <span className="text-slate-400 mx-1.5">•</span>
                    <span className="font-semibold text-[#2563EB]">{rev.productName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-amber-500">{'★'.repeat(rev.rating)}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rev.status === 'Approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rev.status === 'Hidden'
                          ? 'bg-slate-200 text-slate-600'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rev.status}
                    </span>
                  </div>
                </div>
                <p className="text-slate-700">{rev.comment}</p>
                {rev.adminReply && (
                  <p className="text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                    <strong>Store Reply:</strong> {rev.adminReply}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 flex-1 max-w-md">
                    <input
                      type="text"
                      value={replyDrafts[rev.id] ?? rev.adminReply ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                      }
                      placeholder="Write admin reply..."
                      className="flex-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        void updateReviewStatus(rev.id, {
                          adminReply: replyDrafts[rev.id] ?? ''
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-[#0B1739] text-white font-bold text-[11px]"
                    >
                      Reply
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {rev.status !== 'Approved' && (
                      <button
                        type="button"
                        onClick={() => void updateReviewStatus(rev.id, { status: 'Approved' })}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <Check className="w-3 h-3" /> Approve
                      </button>
                    )}
                    {rev.status !== 'Hidden' && (
                      <button
                        type="button"
                        onClick={() => void updateReviewStatus(rev.id, { status: 'Hidden' })}
                        className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-700 font-bold text-[11px]"
                      >
                        Hide
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void deleteReview(rev.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================================
   3. REPORTS & ANALYTICS VIEW
   ========================================================================= */
export const AdminReportsView: React.FC = () => {
  const { orders, products, categories } = useApp();
  const [range, setRange] = useState<DateRangePreset>('month');

  const productMap = new Map(products.map((p) => [p.id, p]));
  const scopedOrders = filterOrdersByRange(orders, range).filter(
    (o) => o.status !== 'Cancelled' && o.status !== 'Returned'
  );

  const revenue = scopedOrders.reduce((s, o) => s + o.total, 0);
  const profit = scopedOrders.reduce((s, o) => s + computeOrderProfit(o, productMap), 0);
  const avgOrder = scopedOrders.length > 0 ? Math.round(revenue / scopedOrders.length) : 0;

  const catBreakdown = categories.map((cat) => {
    let units = 0;
    let catSales = 0;
    for (const o of scopedOrders) {
      for (const item of o.items) {
        const matched = productMap.get(item.productId);
        if (matched?.category === cat.id) {
          units += item.quantity;
          catSales += item.price * item.quantity;
        }
      }
    }
    return { name: cat.name, units, sales: catSales };
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Reports & Analytics</h2>
          <p className="text-xs text-slate-500">
            Live revenue, net print margin, and downloadable CSV business reports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7 Days' },
              { id: 'month', label: 'This Month' },
              { id: 'year', label: 'This Year' },
              { id: 'all', label: 'All Time' }
            ] as const
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRange(r.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                range === r.id ? 'bg-[#0B1739] text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Scoped Orders</span>
          <p className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{scopedOrders.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Scoped Revenue</span>
          <p className="text-2xl font-black text-[#2563EB] mt-1 tabular-nums">{formatINR(revenue)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Scoped Profit</span>
          <p className="text-2xl font-black text-emerald-700 mt-1 tabular-nums">{formatINR(profit)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Avg. Order Value</span>
          <p className="text-2xl font-black text-purple-700 mt-1 tabular-nums">{formatINR(avgOrder)}</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-900 text-sm">Category Sales Report</h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                downloadCsvFile(
                  `klassy_category_report_${range}.csv`,
                  ['Category', 'Units Sold', 'Revenue'],
                  catBreakdown.map((c) => [c.name, c.units, c.sales])
                )
              }
              className="px-3 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Sales CSV
            </button>
            <button
              type="button"
              onClick={() =>
                downloadCsvFile(
                  'klassy_products_inventory.csv',
                  ['ID', 'SKU', 'Name', 'Category', 'Price', 'Cost', 'Stock', 'Views', 'Status'],
                  products.map((p) => [
                    p.id,
                    p.sku || '',
                    p.name,
                    p.categoryName,
                    p.price,
                    p.costPrice ?? '',
                    p.stock,
                    p.viewCount ?? 0,
                    p.status || 'Active'
                  ])
                )
              }
              className="px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Inventory CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Units Sold</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {catBreakdown.map((row) => (
                <tr key={row.name}>
                  <td className="py-2.5 px-3 font-bold text-slate-800">{row.name}</td>
                  <td className="py-2.5 px-3 tabular-nums">{row.units} pcs</td>
                  <td className="py-2.5 px-3 text-right font-extrabold tabular-nums">
                    {formatINR(row.sales)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. WEBSITE MANAGEMENT VIEW (STOREFRONT TEXT + HERO BANNERS)
   ========================================================================= */
export const AdminWebsiteView: React.FC = () => {
  const {
    banners,
    categories,
    addBanner,
    updateBanner,
    deleteBanner,
    storeSettings,
    updateStoreSettings,
    addToast
  } = useApp();

  const [timings, setTimings] = useState(storeSettings.timings);
  const [announcement, setAnnouncement] = useState(storeSettings.announcementText || '');
  const [phone, setPhone] = useState(storeSettings.storePhone);
  const [whatsapp, setWhatsapp] = useState(storeSettings.whatsappNumber);
  const [address, setAddress] = useState(storeSettings.storeAddress);

  const [isBannerOpen, setIsBannerOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState<Partial<HeroBanner>>({
    kicker: 'Custom Print Studio',
    title: 'Personalized Photo Gifts',
    highlight: 'Printed in 24 Hours',
    subtitle: 'High-definition ceramic mugs, cotton tees & velvet cushions.',
    priceTag: 'From ₹199',
    image: '',
    imageAlt: 'Klassy Print Banner',
    categoryId: 'photo-mugs',
    ctaLabel: 'Shop Now',
    isActive: true
  });

  useEffect(() => {
    setTimings(storeSettings.timings);
    setAnnouncement(storeSettings.announcementText || '');
    setPhone(storeSettings.storePhone);
    setWhatsapp(storeSettings.whatsappNumber);
    setAddress(storeSettings.storeAddress);
  }, [storeSettings]);

  const handleSaveWebsiteInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings({
      timings,
      announcementText: announcement,
      storePhone: phone,
      whatsappNumber: whatsapp,
      storeAddress: address
    });
  };

  const handleBannerImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 1100, 0.78, 260000);
      setBannerForm((p) => ({ ...p, image: compressed }));
      addToast('Banner image ready!', 'success');
    } catch {
      addToast('Failed to process banner image.', 'error');
    }
    e.target.value = '';
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.title?.trim()) return;
    const ok = editingBannerId
      ? await updateBanner(editingBannerId, bannerForm)
      : await addBanner({
          kicker: bannerForm.kicker || '',
          title: bannerForm.title.trim(),
          highlight: bannerForm.highlight || '',
          subtitle: bannerForm.subtitle || '',
          priceTag: bannerForm.priceTag || '',
          image: bannerForm.image || '',
          imageAlt: bannerForm.imageAlt || bannerForm.title,
          categoryId: bannerForm.categoryId || 'all',
          ctaLabel: bannerForm.ctaLabel || 'Shop Now',
          isActive: bannerForm.isActive ?? true
        });
    if (ok) setIsBannerOpen(false);
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSaveWebsiteInfo}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4 text-xs"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h2 className="text-base font-extrabold text-slate-900">Website Content & Storefront Info</h2>
              <p className="text-[11px] text-slate-500">
                Manage storefront timings, announcement bar, and official contact info
              </p>
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#2563EB] text-white font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" /> Save Info
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Store Timings</label>
            <input
              type="text"
              value={timings}
              onChange={(e) => setTimings(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Announcement Strip</label>
            <input
              type="text"
              value={announcement}
              onChange={(e) => setAnnouncement(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Store Phone</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">WhatsApp Number</label>
            <input
              type="text"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold text-slate-700 block mb-1">Store Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300"
            />
          </div>
        </div>
      </form>

      {/* Hero Banners Manager */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-sm">Hero Banners ({banners.length})</h3>
            <p className="text-[11px] text-slate-500">Live slides shown on Homepage</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditingBannerId(null);
              setBannerForm({
                kicker: 'Special Offer',
                title: 'Personalized Photo Gifts',
                highlight: 'Flat 20% OFF',
                subtitle: 'Custom photo mugs, T-shirts & frames printed in Rajpur.',
                priceTag: 'From ₹299',
                image: '',
                imageAlt: 'Klassy Print Banner',
                categoryId: 'photo-mugs',
                ctaLabel: 'Shop Now',
                isActive: true
              });
              setIsBannerOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-[#0B1739] text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Banner
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {banners.map((b) => (
            <div key={b.id} className="rounded-xl border border-slate-200 p-3.5 flex gap-3 items-start">
              <img
                src={b.image}
                alt={b.imageAlt}
                className="w-24 h-16 rounded-lg object-cover border border-slate-200 shrink-0 bg-slate-100"
              />
              <div className="flex-1 min-w-0 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-slate-900 truncate">{b.title}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      b.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {b.isActive ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="text-[11px] text-[#2563EB] font-bold truncate">{b.highlight}</p>
                <div className="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingBannerId(b.id);
                      setBannerForm(b);
                      setIsBannerOpen(true);
                    }}
                    className="px-2 py-1 rounded bg-slate-100 hover:bg-blue-50 font-bold text-[11px] inline-flex items-center gap-1"
                  >
                    <Edit className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteBanner(b.id)}
                    className="px-2 py-1 rounded bg-slate-100 hover:bg-rose-50 text-rose-600 font-bold text-[11px] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {isBannerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveBanner}
            className="bg-white rounded-2xl max-w-lg w-full p-5 border border-slate-200 shadow-xl space-y-3 text-xs"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-slate-900">
                {editingBannerId ? 'Edit Banner' : 'Add Hero Banner'}
              </h3>
              <button type="button" onClick={() => setIsBannerOpen(false)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold block mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={bannerForm.title || ''}
                  onChange={(e) => setBannerForm((p) => ({ ...p, title: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Highlight</label>
                <input
                  type="text"
                  value={bannerForm.highlight || ''}
                  onChange={(e) => setBannerForm((p) => ({ ...p, highlight: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Category Target</label>
                <select
                  value={bannerForm.categoryId || 'all'}
                  onChange={(e) => setBannerForm((p) => ({ ...p, categoryId: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="all">All Products</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Price Tag</label>
                <input
                  type="text"
                  value={bannerForm.priceTag || ''}
                  onChange={(e) => setBannerForm((p) => ({ ...p, priceTag: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>
            <div>
              <label className="font-bold block mb-1">Subtitle</label>
              <input
                type="text"
                value={bannerForm.subtitle || ''}
                onChange={(e) => setBannerForm((p) => ({ ...p, subtitle: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={bannerForm.image || ''}
                onChange={(e) => setBannerForm((p) => ({ ...p, image: e.target.value }))}
                placeholder="Banner Image URL or upload"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer">
                Upload
                <input type="file" accept="image/*" onChange={(e) => void handleBannerImage(e)} className="hidden" />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={bannerForm.isActive ?? true}
                onChange={(e) => setBannerForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
              Show Banner on Storefront
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBannerOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 font-bold"
              >
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#2563EB] text-white font-bold">
                Save Banner
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   5. STORE SETTINGS & BACKUP VIEW
   ========================================================================= */
export const AdminSettingsView: React.FC = () => {
  const {
    storeSettings,
    updateStoreSettings,
    products,
    categories,
    orders,
    coupons,
    reviews,
    addToast
  } = useApp();

  const [freeThreshold, setFreeThreshold] = useState(String(storeSettings.freeShippingThreshold));
  const [shippingFee, setShippingFee] = useState(String(storeSettings.defaultShippingFee));
  const [lowThreshold, setLowThreshold] = useState(String(storeSettings.lowStockThreshold));

  useEffect(() => {
    setFreeThreshold(String(storeSettings.freeShippingThreshold));
    setShippingFee(String(storeSettings.defaultShippingFee));
    setLowThreshold(String(storeSettings.lowStockThreshold));
  }, [storeSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings({
      freeShippingThreshold: Number(freeThreshold) || 499,
      defaultShippingFee: Number(shippingFee) || 49,
      lowStockThreshold: Math.max(1, Number(lowThreshold) || 10)
    });
  };

  const handleExportJsonBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      store: 'Klassy Print',
      storeSettings,
      categories,
      products,
      orders,
      coupons,
      reviews
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `klassy_print_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    addToast('Full JSON store backup downloaded!', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4"
      >
        <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
          <SettingsIcon className="w-5 h-5 text-[#2563EB]" />
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Shipping & Inventory Rules</h2>
            <p className="text-[11px] text-slate-500">Saved permanently in Firestore storeSettings</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Free Shipping Above Order Amount (₹)
            </label>
            <input
              type="number"
              min={0}
              value={freeThreshold}
              onChange={(e) => setFreeThreshold(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Default Delivery Fee (₹)</label>
            <input
              type="number"
              min={0}
              value={shippingFee}
              onChange={(e) => setShippingFee(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Global Low Stock Alert Threshold (Units)
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={lowThreshold}
              onChange={(e) => setLowThreshold(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold tabular-nums"
            />
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5"
        >
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </form>

      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-extrabold text-slate-900">Cloud Backup & Export</h3>
          </div>
          <p className="text-slate-600">
            Download a complete snapshot of your live Klassy Print products, orders, categories, coupons, and reviews.
          </p>
          <button
            type="button"
            onClick={handleExportJsonBackup}
            className="px-4 py-2.5 rounded-xl bg-[#0B1739] hover:bg-slate-800 text-white font-bold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4 text-amber-300" /> Download Store Backup (.json)
          </button>
        </div>

        <div className="bg-[#0B1739] text-slate-200 rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2 font-extrabold text-white text-sm">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Firebase Security & Database Active
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Authorized Admin Access enforced for <strong>khushbooyugesh0006@gmail.com</strong> &{' '}
            <strong>+91 9905542661</strong>. Customer accounts remain locked out of Admin data via Firestore Rules.
          </p>
        </div>
      </div>
    </div>
  );
};
