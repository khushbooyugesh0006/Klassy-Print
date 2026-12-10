import React, { useState } from 'react';
import {
  Trash2,
  Heart,
  ShoppingCart,
  ArrowRight,
  Sparkles,
  Tag,
  Truck,
  ShieldCheck,
  MessageCircle,
  Image as ImageIcon,
  ArrowLeft
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CartDrawerOrPage: React.FC = () => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotal,
    cartCount,
    toggleWishlist,
    setActiveTab,
    proceedToCheckout,
    isCustomerAuthenticated,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    sendWhatsAppOrder,
    storeSettings
  } = useApp();

  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const freeThreshold = Math.max(0, Number(storeSettings.freeShippingThreshold ?? 499));
  const defaultShippingFee = Math.max(0, Number(storeSettings.defaultShippingFee ?? 49));
  const shippingCharge = cartTotal >= freeThreshold || cartTotal === 0 ? 0 : defaultShippingFee;

  const couponMinRequired = appliedCoupon
    ? Number(appliedCoupon.minOrderValue ?? appliedCoupon.minOrderAmount ?? 0)
    : 0;
  const isCouponEligible = Boolean(appliedCoupon && cartTotal >= couponMinRequired);
  const discountAmount =
    appliedCoupon && isCouponEligible
      ? Math.round((cartTotal * appliedCoupon.discountPercentage) / 100)
      : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount + shippingCharge);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCodeInput.trim()) return;
    const success = applyCoupon(couponCodeInput);
    if (success) setCouponCodeInput('');
  };

  const handleWhatsAppCartOrder = () => {
    const summary = cart
      .map((item) => {
        const customStr = item.customization?.customText ? ` [Text: "${item.customization.customText}"]` : '';
        return `${item.quantity}x ${item.name} (₹${item.price})${customStr}`;
      })
      .join('\n- ');

    sendWhatsAppOrder({
      productName: `Cart Items (${cartCount} items)`,
      quantity: cartCount,
      customizationSummary: `\n- ${summary}`,
      totalAmount: finalTotal
    });
  };

  const handleSaveForLater = (productId: string, cartItemId: string) => {
    toggleWishlist(productId);
    removeFromCart(cartItemId);
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-3 sm:px-6 py-12 sm:py-16 text-center">
        <div className="bg-white rounded-lg border border-slate-200 p-8 sm:p-10 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-sky-50 text-[#2874f0] flex items-center justify-center mx-auto mb-4">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Your Shopping Cart is Empty
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto mt-1.5">
            Explore personalized photo mugs, t-shirts, cushions, key rings, and frames.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('shop')}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#2874f0] hover:bg-sky-600 text-white font-bold rounded-lg text-xs sm:text-sm"
            >
              Start Shopping
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className="w-full sm:w-auto px-6 py-2.5 bg-[#0f172a] hover:bg-[#172554] text-white font-bold rounded-lg text-xs sm:text-sm"
            >
              Browse Categories
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-4 sm:py-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#2874f0] mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Continue Shopping</span>
          </button>
          <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900">
            Shopping Cart ({cartCount} {cartCount === 1 ? 'item' : 'items'})
          </h1>
        </div>

        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-2.5">
          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-lg p-3 sm:p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4"
            >
              <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-white shrink-0 border border-slate-200 p-1 flex items-center justify-center">
                <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                {item.customization?.uploadedImageUrl && (
                  <button
                    type="button"
                    onClick={() => setPreviewImage(item.customization!.uploadedImageUrl!)}
                    className="absolute bottom-1 right-1 bg-[#2874f0] text-white p-1 rounded shadow-xs"
                    title="View uploaded photo"
                  >
                    <ImageIcon className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-1">
                <h3 className="font-bold text-xs sm:text-sm text-slate-900 line-clamp-2">
                  {item.name}
                </h3>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                  {item.selectedColor && (
                    <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-700">
                      Color: {item.selectedColor}
                    </span>
                  )}
                  {item.selectedSize && (
                    <span className="bg-slate-100 px-2 py-0.5 rounded font-medium text-slate-700">
                      Size: {item.selectedSize}
                    </span>
                  )}
                </div>

                {item.customization?.customText && (
                  <p className="text-[11px] text-[#0f172a] font-bold bg-sky-50 border border-sky-200 px-2 py-0.5 rounded inline-block">
                    “{item.customization.customText}”
                  </p>
                )}

                {item.customization?.uploadedImageUrl && (
                  <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Custom photo attached
                  </p>
                )}
              </div>

              <div className="w-full sm:w-auto flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                <div className="text-left sm:text-right">
                  <span className="font-black text-sm sm:text-base text-slate-950">
                    ₹{item.price * item.quantity}
                  </span>
                  {item.quantity > 1 && (
                    <p className="text-[10px] text-slate-400">₹{item.price} each</p>
                  )}
                </div>

                <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, -1)}
                    className="w-7 h-7 rounded hover:bg-white flex items-center justify-center font-bold text-slate-700 text-xs"
                  >
                    -
                  </button>
                  <span className="w-7 text-center text-xs font-black text-slate-900">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, 1)}
                    className="w-7 h-7 rounded hover:bg-white flex items-center justify-center font-bold text-slate-700 text-xs"
                  >
                    +
                  </button>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => handleSaveForLater(item.productId, item.id)}
                    className="text-slate-500 hover:text-[#2874f0] flex items-center gap-1"
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="text-slate-500 hover:text-rose-600 flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div className="p-3 rounded-lg bg-sky-50 border border-sky-200 flex items-center gap-2.5 text-xs text-[#0f172a]">
            <Truck className="w-4 h-4 text-[#2874f0] shrink-0" />
            <span>
              {shippingCharge === 0 ? (
                <strong>You qualify for FREE Delivery across Rohtas & Bihar!</strong>
              ) : (
                <span>
                  Add items worth <strong>₹{Math.max(0, freeThreshold - cartTotal)}</strong> more for FREE Delivery!
                </span>
              )}
            </span>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 bg-white rounded-lg p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-base text-slate-900 pb-2.5 border-b border-slate-100">
            Price Details
          </h3>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#2874f0]" />
              Apply Coupon
            </label>

            {appliedCoupon ? (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs">
                <div>
                  <span className="font-black text-emerald-800">{appliedCoupon.code}</span>
                  <p className="text-emerald-700 text-[11px]">{appliedCoupon.description}</p>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-rose-600 font-bold ml-2"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="KLASSY10 or GIFT20"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-bold uppercase"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 bg-[#0f172a] hover:bg-[#172554] text-white text-xs font-bold rounded-lg"
                >
                  Apply
                </button>
              </form>
            )}
          </div>

          <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span>Price ({cartCount} items)</span>
              <span className="font-bold text-slate-900">₹{cartTotal}</span>
            </div>

            {appliedCoupon && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>
                  Discount ({appliedCoupon.code} • {appliedCoupon.discountPercentage}%)
                  {!isCouponEligible && (
                    <span className="ml-1 text-amber-700 font-semibold">
                      (Min ₹{couponMinRequired})
                    </span>
                  )}
                </span>
                <span>- ₹{discountAmount}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Delivery Charges</span>
              {shippingCharge === 0 ? (
                <span className="text-emerald-600 font-bold">FREE</span>
              ) : (
                <span className="font-bold text-slate-900">₹{shippingCharge}</span>
              )}
            </div>

            <div className="pt-2.5 border-t border-slate-200 flex justify-between items-baseline">
              <span className="text-sm font-black text-slate-900">Total Amount</span>
              <span className="text-xl font-black text-slate-950">₹{finalTotal}</span>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => proceedToCheckout(true)}
              id="proceed-to-checkout-btn"
              className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 text-white font-extrabold text-xs sm:text-sm rounded-lg shadow-sm flex items-center justify-center gap-1.5"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {!isCustomerAuthenticated && (
              <p className="text-[11px] text-center text-amber-700 font-semibold">
                Checkout के लिए WhatsApp OTP लॉगिन आवश्यक है
              </p>
            )}

            <button
              type="button"
              onClick={handleWhatsAppCartOrder}
              id="whatsapp-cart-order-btn"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Order Full Cart on WhatsApp</span>
            </button>
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Safe & Secure Checkout</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#2874f0]" />
              <span>WhatsApp preview sent before printing</span>
            </div>
          </div>
        </div>
      </div>

      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80">
          <div className="bg-white p-4 rounded-xl max-w-lg w-full relative shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-100 text-slate-700"
            >
              ✕
            </button>
            <h4 className="font-bold text-sm text-slate-900 mb-3">Custom Uploaded Photo Preview</h4>
            <div className="aspect-square w-full rounded-lg overflow-hidden bg-slate-100">
              <img src={previewImage} alt="Preview" className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
