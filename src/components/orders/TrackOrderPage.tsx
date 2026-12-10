import React, { useState } from 'react';
import {
  Search,
  Package,
  CheckCircle2,
  MessageCircle,
  MapPin,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useApp, OrderTrackingInfo } from '../../context/AppContext';
import { OrderStatus } from '../../types';
import { STORE_INFO } from '../../data/mockData';

export const TrackOrderPage: React.FC = () => {
  const { orders, lookupOrderTracking, storeSettings } = useApp();
  const [searchInput, setSearchInput] = useState('');
  const [trackedInfo, setTrackedInfo] = useState<OrderTrackingInfo | null>(() => {
    if (orders[0]) {
      return {
        orderId: orders[0].id,
        date: orders[0].date,
        status: orders[0].status,
        trackingNumber: orders[0].trackingNumber,
        itemSummary: orders[0].items.map((i) => `${i.quantity}x ${i.name}`).join(', '),
        total: orders[0].total,
        paymentMethod: orders[0].paymentMethod,
        paymentStatus: orders[0].paymentStatus,
        citySummary: `${orders[0].shippingAddress.villageTown}, ${orders[0].shippingAddress.district}`
      };
    }
    return null;
  });
  const [searchedOnce, setSearchedOnce] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;
    setIsSearching(true);
    try {
      const result = await lookupOrderTracking(searchInput);
      setTrackedInfo(result);
      setSearchedOnce(true);
    } finally {
      setIsSearching(false);
    }
  };

  const statusTimeline: { status: OrderStatus; label: string; desc: string }[] = [
    { status: 'Pending', label: 'Pending / Order Placed', desc: 'Order logged & awaiting confirmation' },
    { status: 'Confirmed', label: 'Confirmed', desc: 'Order verified by Rajpur studio team' },
    { status: 'Processing', label: 'Processing & Printing', desc: 'Photo optimization & custom thermal printing' },
    { status: 'Packed', label: 'Packed', desc: 'Quality checked & safely packed for dispatch' },
    { status: 'Shipped', label: 'Shipped / Out for Delivery', desc: 'Dispatched via courier & en route to customer' },
    { status: 'Delivered', label: 'Delivered', desc: 'Successfully handed over to customer' }
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'Pending':
      case 'Order Placed':
        return 0;
      case 'Confirmed':
      case 'Order Confirmed':
        return 1;
      case 'Processing':
      case 'In Design':
      case 'Design/Customization':
      case 'Printing':
        return 2;
      case 'Packed':
        return 3;
      case 'Shipped':
      case 'Out for Delivery':
        return 4;
      case 'Delivered':
        return 5;
      default:
        return 0;
    }
  };

  const currentStep = trackedInfo ? getStepIndex(trackedInfo.status) : 0;
  const isCancelledOrReturned =
    trackedInfo?.status === 'Cancelled' || trackedInfo?.status === 'Returned';
  const whatsappNumber = (storeSettings.whatsappNumber || STORE_INFO.whatsapp)
    .replace(/\D/g, '')
    .slice(-10);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto mb-7">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#2874f0] bg-sky-50 px-3 py-1 rounded border border-sky-200">
          Real-Time Tracking
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2.5">
          Track Your Custom Gift Order
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
          Enter your Klassy Print Order ID to check live progress from our Rajpur Rohtas studio.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="max-w-lg mx-auto mb-7">
        <div className="flex gap-2 p-1.5 bg-white border-2 border-slate-200 focus-within:border-[#2874f0] rounded-xl shadow-xs">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter Order ID (e.g. KYG-802219-1234)"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm font-semibold outline-hidden"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
          <button
            type="submit"
            disabled={isSearching}
            className="px-4 py-2 bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs sm:text-sm rounded-lg shadow-xs transition-colors shrink-0 disabled:opacity-60"
          >
            {isSearching ? 'Searching...' : 'Track Order'}
          </button>
        </div>
      </form>

      {/* RESULT CONTAINER */}
      {trackedInfo ? (
        <div className="bg-white rounded-xl p-4 sm:p-6 border border-slate-200 shadow-sm space-y-6 animate-in fade-in duration-200">
          {/* Order Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900">
                  Order #{trackedInfo.orderId}
                </h2>
                <span className="bg-sky-50 text-[#2874f0] text-xs font-bold px-2.5 py-0.5 rounded border border-sky-200">
                  {trackedInfo.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Placed on{' '}
                {trackedInfo.date
                  ? new Date(trackedInfo.date).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })
                  : 'Recent'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                const message = encodeURIComponent(
                  `Namaste Klassy Print! I need an update regarding my order #${trackedInfo.orderId}.`
                );
                window.open(`https://wa.me/91${whatsappNumber}?text=${message}`, '_blank');
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs flex items-center justify-center gap-1.5 self-start sm:self-auto transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Help for this Order</span>
            </button>
          </div>

          {isCancelledOrReturned ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold block">Order Status: {trackedInfo.status}</span>
                <span className="text-[11px] text-rose-700 mt-0.5 block">
                  If you need any assistance or refund details for this order, please contact us on WhatsApp at +91 {whatsappNumber}.
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900">Live Progress Timeline</h3>

              <div className="relative pl-6 sm:pl-8 space-y-5 sm:space-y-6 before:absolute before:left-2 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {statusTimeline.map((step, idx) => {
                  const isPassed = idx <= currentStep;
                  const isCurrent = idx === currentStep;

                  return (
                    <div key={step.status} className="relative flex items-start gap-4">
                      <div
                        className={`absolute -left-6 sm:-left-8 top-0.5 w-5 h-5 sm:w-7 sm:h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                          isCurrent
                            ? 'bg-[#2874f0] text-white ring-4 ring-sky-100 shadow-sm'
                            : isPassed
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 text-slate-400'
                        }`}
                      >
                        {isPassed ? <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <span>{idx + 1}</span>}
                      </div>

                      <div>
                        <h4
                          className={`text-xs sm:text-sm font-bold ${
                            isCurrent ? 'text-[#2874f0] font-black' : isPassed ? 'text-slate-900' : 'text-slate-400'
                          }`}
                        >
                          {step.label}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Order Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs">
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200/70 space-y-1.5">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                <MapPin className="w-4 h-4 text-[#2874f0]" />
                Destination & Tracking
              </h4>
              {trackedInfo.citySummary && (
                <p className="text-slate-700">
                  <strong>Destination:</strong> {trackedInfo.citySummary}
                </p>
              )}
              {trackedInfo.trackingNumber && (
                <p className="text-slate-700 font-mono">
                  <strong>Tracking Ref:</strong> {trackedInfo.trackingNumber}
                </p>
              )}
              <p className="text-slate-700">
                <strong>Payment Status:</strong> {trackedInfo.paymentStatus}
              </p>
            </div>

            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200/70 space-y-2">
              <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                <Package className="w-4 h-4 text-[#2874f0]" />
                Items & Payment
              </h4>
              <p className="text-[11px] text-slate-700 font-medium">{trackedInfo.itemSummary}</p>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-xs">
                <span>Total Amount:</span>
                <span className="text-emerald-700 font-extrabold">
                  ₹{trackedInfo.total} ({trackedInfo.paymentMethod})
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : searchedOnce ? (
        <div className="bg-white rounded-xl p-8 text-center border border-slate-200 shadow-xs space-y-2.5">
          <AlertCircle className="w-10 h-10 text-[#2874f0] mx-auto" />
          <h3 className="text-lg font-bold text-slate-900">Order Not Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            We couldn't find any order matching "{searchInput}". Please double check your Order ID or WhatsApp us at 9905542661.
          </p>
        </div>
      ) : null}
    </div>
  );
};
