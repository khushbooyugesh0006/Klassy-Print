import React, { useState } from 'react';
import {
  Search,
  Eye,
  X,
  MessageCircle,
  Truck,
  CreditCard,
  Users,
  ShoppingBag,
  CheckCircle2,
  Clock,
  RefreshCcw,
  Trash2,
  Printer,
  Download,
  FileText
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Order, OrderStatus } from '../../types';
import { STORE_INFO } from '../../data/mockData';
import {
  AggregatedCustomer,
  aggregateCustomers,
  downloadCsvFile,
  formatINR
} from '../../utils/adminHelpers';
import { OrderDocumentsModal } from '../common/OrderDocumentsModal';
import {
  downloadInvoicePdf,
  downloadShippingLabelPdf,
  getOrderInvoiceNumber
} from '../../utils/documentPdf';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Order Placed',
  'Order Confirmed',
  'In Design',
  'Printing',
  'Returned'
];

const STATUS_TABS: { label: string; match: (s: OrderStatus) => boolean }[] = [
  { label: 'All', match: () => true },
  { label: 'Pending', match: (s) => s === 'Pending' || s === 'Order Placed' },
  { label: 'Confirmed', match: (s) => s === 'Confirmed' || s === 'Order Confirmed' },
  {
    label: 'Processing',
    match: (s) => ['Processing', 'In Design', 'Design/Customization', 'Printing'].includes(s)
  },
  { label: 'Packed', match: (s) => s === 'Packed' },
  { label: 'Shipped', match: (s) => s === 'Shipped' || s === 'Out for Delivery' },
  { label: 'Delivered', match: (s) => s === 'Delivered' },
  { label: 'Cancelled', match: (s) => s === 'Cancelled' || s === 'Returned' }
];

/* =========================================================================
   1. ORDERS MANAGEMENT VIEW + DETAIL MODAL
   ========================================================================= */
export const AdminOrdersView: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { orders, updateOrderDetails, deleteOrder, storeSettings } = useApp();
  const [statusTab, setStatusTab] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [docModal, setDocModal] = useState<{ order: Order; mode: 'invoice' | 'label' } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modal edit fields
  const [editStatus, setEditStatus] = useState<OrderStatus>('Order Placed');
  const [editPaymentStatus, setEditPaymentStatus] = useState<'Pending' | 'Paid' | 'Refunded'>('Pending');
  const [editTracking, setEditTracking] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.paymentStatus);
    setEditTracking(order.trackingNumber || '');
  };

  const handleSaveOrderModal = async () => {
    if (!selectedOrder) return;
    setIsUpdating(true);
    const ok = await updateOrderDetails(selectedOrder.id, {
      status: editStatus,
      paymentStatus: editPaymentStatus,
      trackingNumber: editTracking
    });
    setIsUpdating(false);
    if (ok) setSelectedOrder(null);
  };

  const query = (search || globalSearch).trim().toLowerCase();
  const activeTabDef = STATUS_TABS.find((t) => t.label === statusTab) || STATUS_TABS[0];

  const filtered = orders.filter((o) => {
    const matchesTab = activeTabDef.match(o.status);
    const matchesQuery =
      !query ||
      o.id.toLowerCase().includes(query) ||
      o.customerName.toLowerCase().includes(query) ||
      o.customerMobile.includes(query) ||
      (o.trackingNumber || '').toLowerCase().includes(query);
    return matchesTab && matchesQuery;
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Orders Management</h2>
          <p className="text-xs text-slate-500">
            Track custom print jobs, photo uploads, payment confirmation & delivery ({orders.length} orders)
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            downloadCsvFile(
              'klassy_print_orders.csv',
              ['Order ID', 'Date', 'Customer', 'Mobile', 'Items', 'Total', 'Payment', 'Payment Status', 'Order Status', 'Tracking'],
              filtered.map((o) => [
                o.id,
                o.date,
                o.customerName,
                o.customerMobile,
                o.items.map((i) => `${i.quantity}x ${i.name}`).join('; '),
                o.total,
                o.paymentMethod,
                o.paymentStatus,
                o.status,
                o.trackingNumber || ''
              ])
            )
          }
          className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
        >
          <Download className="w-4 h-4 text-[#2563EB]" /> Export Orders CSV
        </button>
      </div>

      {/* Status Filter Pills + Search */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((t) => {
            const count = orders.filter((o) => t.match(o.status)).length;
            return (
              <button
                key={t.label}
                type="button"
                onClick={() => setStatusTab(t.label)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                  statusTab === t.label
                    ? 'bg-[#0B1739] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, Customer Name, Mobile, or Tracking ID..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-[#2563EB] outline-hidden"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Items</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Payment</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-500">
                    <ShoppingBag className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No orders found in this view</p>
                  </td>
                </tr>
              ) : (
                filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-[#2563EB]">{o.id}</div>
                      <div className="text-[11px] text-slate-400 tabular-nums">{o.date}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{o.customerName}</div>
                      <div className="text-[11px] text-slate-500 tabular-nums">+91 {o.customerMobile}</div>
                    </td>
                    <td className="py-3 px-3 max-w-[200px]">
                      <div className="truncate font-medium text-slate-800">
                        {o.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </div>
                      {o.items.some((i) => i.customization?.uploadedImageUrl || i.customization?.customText) && (
                        <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 text-[10px] font-bold">
                          Custom Print Files
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-slate-900 tabular-nums">
                      {formatINR(o.total)}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-700">{o.paymentMethod}</div>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          o.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : o.paymentStatus === 'Refunded'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={o.status}
                        onChange={(e) =>
                          void updateOrderDetails(o.id, { status: e.target.value as OrderStatus })
                        }
                        className="px-2 py-1 rounded-lg border border-slate-300 bg-white font-bold text-[11px] text-slate-800"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setDocModal({ order: o, mode: 'invoice' })}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB]"
                          title={`Invoice (${getOrderInvoiceNumber(o)})`}
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDocModal({ order: o, mode: 'label' })}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700"
                          title="Shipping Label (A4 / 4x6)"
                        >
                          <Truck className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openOrderModal(o)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-[#2563EB] font-bold inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect
                        </button>
                        {confirmDeleteId === o.id ? (
                          <span className="inline-flex items-center gap-1 ml-1">
                            <button
                              type="button"
                              onClick={() => {
                                void deleteOrder(o.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded bg-slate-200 text-slate-700 text-[10px] font-bold"
                            >
                              No
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(o.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete Order"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Inspection & Print Slip Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-5 sm:p-6 border border-slate-200 shadow-xl space-y-4 text-xs my-8">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#2563EB]">
                  Order Print & Dispatch Sheet
                </span>
                <h3 className="text-base font-black text-slate-900 font-mono">{selectedOrder.id}</h3>
                <p className="text-[11px] text-slate-500">Placed on {selectedOrder.date}</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDocModal({ order: selectedOrder, mode: 'invoice' })}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 font-bold text-[#2563EB] inline-flex items-center gap-1"
                >
                  <FileText className="w-3.5 h-3.5" /> Invoice
                </button>
                <button
                  type="button"
                  onClick={() => downloadInvoicePdf(selectedOrder, storeSettings)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 inline-flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Invoice PDF
                </button>
                <button
                  type="button"
                  onClick={() => setDocModal({ order: selectedOrder, mode: 'label' })}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 font-bold text-emerald-700 inline-flex items-center gap-1"
                >
                  <Printer className="w-3.5 h-3.5" /> Label
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-400 uppercase text-[10px]">Customer Info</div>
                <div className="font-extrabold text-slate-900">{selectedOrder.customerName}</div>
                <div className="text-slate-600">+91 {selectedOrder.customerMobile}</div>
                {selectedOrder.customerEmail && (
                  <div className="text-slate-600">{selectedOrder.customerEmail}</div>
                )}
                <a
                  href={`https://wa.me/91${selectedOrder.customerMobile.replace(/\D/g, '')}?text=${encodeURIComponent(
                    `Namaste ${selectedOrder.customerName}, regarding your Klassy Print order #${selectedOrder.id} (Status: ${selectedOrder.status}).`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 mt-1 text-emerald-700 font-bold hover:underline"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp Customer
                </a>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-400 uppercase text-[10px]">
                  {selectedOrder.shippingAddress.deliveryType === 'pickup'
                    ? 'Store Pickup (Rajpur Counter)'
                    : 'Delivery Address'}
                </div>
                <div className="font-semibold text-slate-800">
                  {selectedOrder.shippingAddress.houseAddress}
                </div>
                <div className="text-slate-600">
                  {selectedOrder.shippingAddress.villageTown}, {selectedOrder.shippingAddress.district},{' '}
                  {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pinCode}
                </div>
              </div>
            </div>

            {/* Ordered Items & Print Proof Assets */}
            <div className="space-y-2">
              <div className="font-bold text-slate-700">Ordered Items & Customization</div>
              {selectedOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row gap-3 items-start"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{item.name}</span>
                      <span className="font-extrabold tabular-nums">
                        {item.quantity} × {formatINR(item.price)}
                      </span>
                    </div>
                    {item.customization && (
                      <div className="mt-2 p-2.5 rounded-lg bg-sky-50 border border-sky-200 space-y-1.5">
                        {item.customization.customText && (
                          <div>
                            <strong>Custom Text:</strong> &ldquo;{item.customization.customText}&rdquo;
                          </div>
                        )}
                        <div className="flex flex-wrap gap-3 text-[11px]">
                          {item.customization.selectedSize && (
                            <span>Size: <strong>{item.customization.selectedSize}</strong></span>
                          )}
                          {item.customization.selectedColor && (
                            <span>Color: <strong>{item.customization.selectedColor}</strong></span>
                          )}
                        </div>
                        {item.customization.specialInstructions && (
                          <div className="text-[11px] text-slate-700">
                            <strong>Note:</strong> {item.customization.specialInstructions}
                          </div>
                        )}
                        {item.customization.uploadedImageUrl && (
                          <div className="flex items-center gap-3 pt-1">
                            <img
                              src={item.customization.uploadedImageUrl}
                              alt="Customer upload"
                              className="w-16 h-16 rounded-lg object-cover border border-sky-300"
                            />
                            <a
                              href={item.customization.uploadedImageUrl}
                              download={`klassy-print-${selectedOrder.id}-item-${idx + 1}.jpg`}
                              className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] text-white font-bold inline-flex items-center gap-1"
                            >
                              <Download className="w-3.5 h-3.5" /> Download Print Photo
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals & Status Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Order Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Payment Status</label>
                <select
                  value={editPaymentStatus}
                  onChange={(e) =>
                    setEditPaymentStatus(e.target.value as 'Pending' | 'Paid' | 'Refunded')
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold bg-white"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tracking Number</label>
                <input
                  type="text"
                  value={editTracking}
                  onChange={(e) => setEditTracking(e.target.value)}
                  placeholder="KYG-TRACK-..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <div className="flex items-center gap-4 tabular-nums">
                <span>Subtotal: {formatINR(selectedOrder.subtotal)}</span>
                <span>Discount: -{formatINR(selectedOrder.discount)}</span>
                <span>Shipping: {formatINR(selectedOrder.shipping)}</span>
                <span className="font-black text-slate-900 text-sm">
                  Total: {formatINR(selectedOrder.total)}
                </span>
              </div>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => void handleSaveOrderModal()}
                className="px-5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 disabled:opacity-50 text-white font-bold"
              >
                {isUpdating ? 'Saving...' : 'Save Order Updates'}
              </button>
            </div>
          </div>
        </div>
      )}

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
   2. CUSTOMERS DIRECTORY VIEW
   ========================================================================= */
export const AdminCustomersView: React.FC<{ globalSearch: string }> = ({ globalSearch }) => {
  const { orders, cloudCustomers } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<AggregatedCustomer | null>(null);

  const customers = aggregateCustomers(orders, cloudCustomers);
  const query = (search || globalSearch).trim().toLowerCase();
  const filtered = customers.filter(
    (c) =>
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.mobile.includes(query) ||
      c.city.toLowerCase().includes(query)
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Customers Directory</h2>
          <p className="text-xs text-slate-500">
            Real registered & ordering customers ({customers.length} unique customers)
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            downloadCsvFile(
              'klassy_print_customers.csv',
              ['Name', 'Mobile', 'City', 'Total Orders', 'Total Spent', 'Pending Balance', 'Last Order'],
              filtered.map((c) => [
                c.name,
                c.mobile,
                c.city,
                c.totalOrders,
                c.totalSpent,
                c.pendingBalance,
                c.lastOrderDate
              ])
            )
          }
          className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5"
        >
          <Download className="w-4 h-4 text-[#2563EB]" /> Export Customers CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers by name, mobile, or village/district..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:border-[#2563EB] outline-hidden"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-3">Mobile</th>
                <th className="py-3 px-3">City / District</th>
                <th className="py-3 px-3">Orders</th>
                <th className="py-3 px-3">Total Spent</th>
                <th className="py-3 px-3">Outstanding</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-slate-500">
                    <Users className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No customers recorded yet</p>
                  </td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.mobile} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                    <td className="py-3 px-3 tabular-nums text-slate-700">+91 {c.mobile}</td>
                    <td className="py-3 px-3 text-slate-600">{c.city}</td>
                    <td className="py-3 px-3 font-bold tabular-nums">{c.totalOrders}</td>
                    <td className="py-3 px-3 font-extrabold text-emerald-700 tabular-nums">
                      {formatINR(c.totalSpent)}
                    </td>
                    <td className="py-3 px-3 font-bold tabular-nums text-amber-600">
                      {formatINR(c.pendingBalance)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedCustomer(c)}
                          className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-[#2563EB] font-bold"
                        >
                          History
                        </button>
                        <a
                          href={`https://wa.me/91${c.mobile}?text=${encodeURIComponent(
                            `Namaste ${c.name} from ${STORE_INFO.name}!`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700"
                          title="Message on WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 border border-slate-200 shadow-xl space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-sm text-slate-900">{selectedCustomer.name}</h3>
                <p className="text-[11px] text-slate-500">
                  +91 {selectedCustomer.mobile} • {selectedCustomer.city}
                </p>
              </div>
              <button type="button" onClick={() => setSelectedCustomer(null)}>
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto space-y-2">
              {selectedCustomer.orders.length === 0 ? (
                <p className="text-slate-500 py-6 text-center">Registered account with no orders yet.</p>
              ) : (
                selectedCustomer.orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-mono font-bold text-[#2563EB]">{ord.id}</div>
                      <div className="text-[11px] text-slate-500">
                        {ord.date} • {ord.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-extrabold tabular-nums">{formatINR(ord.total)}</div>
                      <div className="text-[10px] font-bold text-slate-500">{ord.status}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* =========================================================================
   3. PAYMENTS & COLLECTION SUMMARY VIEW
   ========================================================================= */
export const AdminPaymentsView: React.FC = () => {
  const { orders, updateOrderDetails } = useApp();
  const [filter, setFilter] = useState<'all' | 'Paid' | 'Pending' | 'Refunded'>('all');

  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const codTotal = activeOrders
    .filter((o) => o.paymentMethod === 'COD')
    .reduce((s, o) => s + o.total, 0);
  const upiTotal = activeOrders
    .filter((o) => o.paymentMethod === 'UPI')
    .reduce((s, o) => s + o.total, 0);
  const onlineTotal = activeOrders
    .filter((o) => o.paymentMethod === 'Online Payment')
    .reduce((s, o) => s + o.total, 0);
  const paidTotal = activeOrders
    .filter((o) => o.paymentStatus === 'Paid')
    .reduce((s, o) => s + o.total, 0);
  const pendingTotal = activeOrders
    .filter((o) => o.paymentStatus === 'Pending')
    .reduce((s, o) => s + o.total, 0);
  const refundedTotal = orders
    .filter((o) => o.paymentStatus === 'Refunded')
    .reduce((s, o) => s + o.total, 0);

  const visible = orders.filter((o) => filter === 'all' || o.paymentStatus === filter);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Paid', val: paidTotal, color: 'text-emerald-700', icon: CheckCircle2 },
          { label: 'Pending COD', val: pendingTotal, color: 'text-amber-600', icon: Clock },
          { label: 'UPI Volume', val: upiTotal, color: 'text-[#2563EB]', icon: CreditCard },
          { label: 'COD Volume', val: codTotal, color: 'text-indigo-700', icon: CreditCard },
          { label: 'Online Pay', val: onlineTotal, color: 'text-purple-700', icon: CreditCard },
          { label: 'Refunded', val: refundedTotal, color: 'text-rose-600', icon: RefreshCcw }
        ].map((card) => (
          <div key={card.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>{card.label}</span>
              <card.icon className={`w-4 h-4 ${card.color}`} />
            </div>
            <p className={`text-xl font-black mt-1 tabular-nums ${card.color}`}>
              {formatINR(card.val)}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-3.5 flex items-center gap-2 text-xs font-bold">
        {(['all', 'Paid', 'Pending', 'Refunded'] as const).map((st) => (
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

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Customer</th>
                <th className="py-3 px-3">Method</th>
                <th className="py-3 px-3">Amount</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Quick Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No payment transactions match this filter.
                  </td>
                </tr>
              ) : (
                visible.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 font-mono font-bold text-[#2563EB]">{o.id}</td>
                    <td className="py-3 px-3 tabular-nums text-slate-600">{o.date}</td>
                    <td className="py-3 px-3 font-bold text-slate-900">{o.customerName}</td>
                    <td className="py-3 px-3 font-semibold text-slate-700">{o.paymentMethod}</td>
                    <td className="py-3 px-3 font-extrabold tabular-nums">{formatINR(o.total)}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          o.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : o.paymentStatus === 'Refunded'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {o.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => void updateOrderDetails(o.id, { paymentStatus: 'Paid' })}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                          >
                            Mark Paid
                          </button>
                        )}
                        {o.paymentStatus !== 'Refunded' && (
                          <button
                            type="button"
                            onClick={() => void updateOrderDetails(o.id, { paymentStatus: 'Refunded' })}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 text-[11px] font-bold"
                          >
                            Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. SHIPPING & DELIVERY DISPATCH VIEW
   ========================================================================= */
export const AdminShippingView: React.FC = () => {
  const { orders, updateOrderDetails, storeSettings } = useApp();
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [labelOrder, setLabelOrder] = useState<Order | null>(null);

  const shippable = orders.filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned');

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Shipping & Delivery Dispatch</h2>
          <p className="text-xs text-slate-500">
            Assign courier tracking IDs and generate A4 / 4×6 inch shipping labels
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-[#2563EB]">
            Courier Delivery: {shippable.filter((o) => o.shippingAddress.deliveryType === 'delivery').length}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500 font-bold">
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-3">Destination</th>
                <th className="py-3 px-3">Mode</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Tracking ID</th>
                <th className="py-3 px-4 text-right">Label &amp; Dispatch Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shippable.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-500">
                    <Truck className="w-9 h-9 text-slate-300 mx-auto mb-2" />
                    <p className="font-bold text-slate-700">No active shipments yet</p>
                  </td>
                </tr>
              ) : (
                shippable.map((o) => {
                  const trackVal = trackingDrafts[o.id] ?? o.trackingNumber ?? '';
                  return (
                    <tr key={o.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-mono font-bold text-[#2563EB]">{o.id}</div>
                        <div className="text-[11px] text-slate-500">{o.customerName}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700">
                        {o.shippingAddress.villageTown}, {o.shippingAddress.district} (
                        {o.shippingAddress.pinCode})
                      </td>
                      <td className="py-3 px-3 font-bold uppercase text-[10px]">
                        {o.paymentStatus === 'Paid' || o.paymentMethod !== 'COD' ? 'PREPAID' : 'COD'}
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-blue-50 text-[#2563EB] font-bold text-[10px]">
                          {o.status}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <input
                          type="text"
                          value={trackVal}
                          onChange={(e) =>
                            setTrackingDrafts((prev) => ({ ...prev, [o.id]: e.target.value }))
                          }
                          placeholder="Enter Tracking ID"
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-[11px] w-36"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setLabelOrder(o)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] inline-flex items-center gap-1"
                          >
                            <Printer className="w-3.5 h-3.5" /> Label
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
                            className="px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] inline-flex items-center gap-1"
                            title="Download Shipping Label PDF"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>{storeSettings.shippingLabelFormat || '4x6'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateOrderDetails(o.id, {
                                status: 'Shipped',
                                trackingNumber: trackVal
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-[#2563EB] text-white font-bold text-[11px]"
                          >
                            Shipped
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void updateOrderDetails(o.id, {
                                status: 'Delivered',
                                paymentStatus: 'Paid',
                                trackingNumber: trackVal
                              })
                            }
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-[11px]"
                          >
                            Delivered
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

      {labelOrder && (
        <OrderDocumentsModal
          order={labelOrder}
          initialMode="label"
          allowedModes={['label', 'invoice']}
          onClose={() => setLabelOrder(null)}
        />
      )}
    </div>
  );
};
