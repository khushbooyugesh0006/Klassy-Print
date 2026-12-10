import React, { useState } from 'react';
import {
  ShieldCheck,
  CreditCard,
  Smartphone,
  Banknote,
  MessageCircle,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  MapPin,
  Lock,
  FileText,
  Download
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ShippingAddress, Order } from '../../types';
import { STORE_INFO } from '../../data/mockData';
import { OrderDocumentsModal } from '../common/OrderDocumentsModal';
import { downloadInvoicePdf, getOrderInvoiceNumber } from '../../utils/documentPdf';
import { apiUrl, API_FETCH_CREDENTIALS } from '../../utils/api';

export const CheckoutPage: React.FC = () => {
  const {
    directCheckoutItem,
    cart,
    updateCartQuantity,
    appliedCoupon,
    createOrder,
    setActiveTab,
    proceedToCheckout,
    user,
    customerAuthToken,
    isCustomerAuthenticated,
    isCustomerSessionChecking,
    storeSettings,
    addToast
  } = useApp();

  const checkoutItems = directCheckoutItem ? [directCheckoutItem] : cart;
  const itemsTotal = checkoutItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const itemsCount = checkoutItems.reduce((sum, item) => sum + item.quantity, 0);

  const freeThreshold = Math.max(0, Number(storeSettings.freeShippingThreshold ?? 499));
  const defaultShippingFee = Math.max(0, Number(storeSettings.defaultShippingFee ?? 49));
  const shippingCharge = itemsTotal >= freeThreshold || itemsTotal === 0 ? 0 : defaultShippingFee;

  const couponMinRequired = appliedCoupon
    ? Number(appliedCoupon.minOrderValue ?? appliedCoupon.minOrderAmount ?? 0)
    : 0;
  const isCouponEligible = Boolean(appliedCoupon && itemsTotal >= couponMinRequired);
  const discountAmount =
    appliedCoupon && isCouponEligible
      ? Math.round((itemsTotal * appliedCoupon.discountPercentage) / 100)
      : 0;
  const finalTotal = Math.max(0, itemsTotal - discountAmount + shippingCharge);

  // Form State (Home / Shop Delivery only)
  const deliveryType = 'delivery' as const;
  const [fullName, setFullName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [email, setEmail] = useState(user?.email || '');
  const [houseAddress, setHouseAddress] = useState(user?.savedAddresses?.[0]?.houseAddress || '');
  const [villageTown, setVillageTown] = useState(user?.savedAddresses?.[0]?.villageTown || 'Rajpur');
  const [district, setDistrict] = useState(user?.savedAddresses?.[0]?.district || 'Rohtas');
  const [state, setState] = useState(user?.savedAddresses?.[0]?.state || 'Bihar');
  const [pinCode, setPinCode] = useState(user?.savedAddresses?.[0]?.pinCode || '802219');

  // Payment Method & Gateway Availability
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD' | 'Online Payment'>('COD');
  const [selectedUpiApp, setSelectedUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'other'>('phonepe');
  const [upiId, setUpiId] = useState('');
  const [onlinePaymentEnabled, setOnlinePaymentEnabled] = useState(false);
  const [paymentMode, setPaymentMode] = useState<'test' | 'live' | 'unconfigured'>('unconfigured');
  const [razorpayKeyId, setRazorpayKeyId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentStageLabel, setPaymentStageLabel] = useState<string>('Submitting Order...');
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [paymentFailure, setPaymentFailure] = useState<{
    title: string;
    message: string;
    code?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    stage: 'config' | 'checkout' | 'verification' | 'order_save';
    pendingProofToken?: string;
  } | null>(null);

  const hydratedUserMobileRef = React.useRef<string | null>(user?.mobile || null);

  React.useEffect(() => {
    if (!user) return;
    if (hydratedUserMobileRef.current !== user.mobile) {
      hydratedUserMobileRef.current = user.mobile;
      if (!fullName.trim()) setFullName(user.name || '');
      if (!mobile.trim()) setMobile(user.mobile || '');
      if (!email.trim() && user.email) setEmail(user.email);
      const addr = user.savedAddresses?.[0];
      if (addr) {
        if (!houseAddress.trim() && addr.houseAddress) setHouseAddress(addr.houseAddress);
        if (addr.villageTown) setVillageTown(addr.villageTown);
        if (addr.district) setDistrict(addr.district);
        if (addr.state) setState(addr.state);
        if (addr.pinCode) setPinCode(addr.pinCode);
      }
    }
  }, [user, fullName, mobile, email, houseAddress]);

  React.useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/payments/config'), { credentials: API_FETCH_CREDENTIALS })
      .then((res) => (res.ok ? res.json() : null))
      .then((cfg) => {
        if (!active || !cfg) return;
        setOnlinePaymentEnabled(Boolean(cfg.onlinePaymentEnabled && cfg.keyId));
        setRazorpayKeyId(typeof cfg.keyId === 'string' ? cfg.keyId : null);
        setPaymentMode(
          cfg.mode === 'test' || cfg.mode === 'live' ? cfg.mode : 'unconfigured'
        );
      })
      .catch(() => {
        // Keep onlinePaymentEnabled false if gateway config endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (!isCustomerSessionChecking && !isCustomerAuthenticated && !completedOrder) {
      proceedToCheckout(false);
    }
  }, [isCustomerSessionChecking, isCustomerAuthenticated, completedOrder, proceedToCheckout]);

  const loadRazorpayScript = (): Promise<boolean> => {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve(true);
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  interface RazorpayClientError extends Error {
    code?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    stage?: 'config' | 'checkout' | 'verification';
  }

  const buildPaymentError = (
    message: string,
    opts?: {
      code?: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      stage?: 'config' | 'checkout' | 'verification';
    }
  ): RazorpayClientError => {
    const err = new Error(message) as RazorpayClientError;
    err.code = opts?.code;
    err.razorpayOrderId = opts?.razorpayOrderId;
    err.razorpayPaymentId = opts?.razorpayPaymentId;
    err.stage = opts?.stage || 'checkout';
    return err;
  };

  const runRazorpayPayment = async (
    amountInr: number,
    cleanedMobile: string
  ): Promise<{ paymentProofToken: string; razorpayOrderId: string; razorpayPaymentId: string }> => {
    if (!onlinePaymentEnabled || !razorpayKeyId) {
      throw buildPaymentError(
        'Razorpay Test Keys (RAZORPAY_KEY_ID और RAZORPAY_KEY_SECRET) अभी सर्वर Environment Variables में सेट नहीं हैं।',
        { code: 'GATEWAY_NOT_CONFIGURED', stage: 'config' }
      );
    }

    setPaymentStageLabel('Loading Razorpay Checkout...');
    const scriptReady = await loadRazorpayScript();
    if (!scriptReady) {
      throw buildPaymentError('Could not load Razorpay Checkout SDK. Check your internet connection.', {
        code: 'SDK_LOAD_FAILED',
        stage: 'checkout'
      });
    }

    setPaymentStageLabel('Creating Razorpay Order...');
    const createRes = await fetch(apiUrl('/api/payments/create-order'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customerAuthToken ? { Authorization: `Bearer ${customerAuthToken}` } : {})
      },
      credentials: API_FETCH_CREDENTIALS,
      body: JSON.stringify({ amount: amountInr })
    });
    const orderPayload = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !orderPayload?.id) {
      throw buildPaymentError(
        typeof orderPayload?.error === 'string'
          ? orderPayload.error
          : 'Failed to create online payment order.',
        { code: 'ORDER_CREATE_FAILED', stage: 'checkout' }
      );
    }

    setPaymentStageLabel('Complete Payment in Razorpay Window...');
    const rzpResult = await new Promise<{
      razorpay_order_id: string;
      razorpay_payment_id: string;
      razorpay_signature: string;
    }>((resolve, reject) => {
      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => {
            open: () => void;
            on: (event: string, cb: (resp: unknown) => void) => void;
          };
        }
      ).Razorpay;

      let settled = false;
      const settleReject = (err: RazorpayClientError) => {
        if (settled) return;
        settled = true;
        reject(err);
      };
      const settleResolve = (resp: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        if (settled) return;
        settled = true;
        resolve(resp);
      };

      const rzp = new RazorpayCtor({
        key: orderPayload.keyId || razorpayKeyId,
        amount: orderPayload.amount,
        currency: orderPayload.currency || 'INR',
        name: 'KLASSY PRINT',
        description: 'Custom Photo Gifts & Printing Order',
        order_id: orderPayload.id,
        prefill: {
          name: fullName.trim(),
          contact: `+91${cleanedMobile}`,
          ...(email.trim() ? { email: email.trim() } : {})
        },
        notes: {
          customerName: fullName.trim(),
          mobile: cleanedMobile,
          mode: orderPayload.mode || paymentMode
        },
        theme: { color: '#2874f0' },
        handler: (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => settleResolve(response),
        modal: {
          ondismiss: () =>
            settleReject(
              buildPaymentError('Payment was cancelled before completion.', {
                code: 'PAYMENT_CANCELLED',
                razorpayOrderId: String(orderPayload.id),
                stage: 'checkout'
              })
            )
        }
      });

      if (typeof rzp.on === 'function') {
        rzp.on('payment.failed', (failureResp: unknown) => {
          const errObj =
            typeof failureResp === 'object' && failureResp !== null && 'error' in failureResp
              ? (failureResp as {
                  error?: {
                    description?: string;
                    reason?: string;
                    code?: string;
                    metadata?: { order_id?: string; payment_id?: string };
                  };
                }).error
              : undefined;
          settleReject(
            buildPaymentError(
              errObj?.description || errObj?.reason || 'Payment declined by bank or payment gateway.',
              {
                code: errObj?.code || 'PAYMENT_FAILED',
                razorpayOrderId: errObj?.metadata?.order_id || String(orderPayload.id),
                razorpayPaymentId: errObj?.metadata?.payment_id,
                stage: 'checkout'
              }
            )
          );
        });
      }

      rzp.open();
    });

    setPaymentStageLabel('Verifying Payment Signature on Server...');
    const verifyRes = await fetch(apiUrl('/api/payments/verify'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(customerAuthToken ? { Authorization: `Bearer ${customerAuthToken}` } : {})
      },
      credentials: API_FETCH_CREDENTIALS,
      body: JSON.stringify({
        ...rzpResult,
        amount: amountInr
      })
    });
    const verifyData = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || !verifyData?.verified || !verifyData?.paymentProofToken) {
      throw buildPaymentError(
        typeof verifyData?.error === 'string' ? verifyData.error : 'Payment signature verification failed.',
        {
          code: 'SIGNATURE_VERIFICATION_FAILED',
          razorpayOrderId: rzpResult.razorpay_order_id,
          razorpayPaymentId: rzpResult.razorpay_payment_id,
          stage: 'verification'
        }
      );
    }

    return {
      paymentProofToken: String(verifyData.paymentProofToken),
      razorpayOrderId: rzpResult.razorpay_order_id,
      razorpayPaymentId: rzpResult.razorpay_payment_id
    };
  };

  const executeOrderPlacement = async (existingProof?: {
    paymentProofToken: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
  }) => {
    if (!isCustomerAuthenticated) {
      addToast('ऑर्डर प्लेस करने के लिए कृपया WhatsApp OTP से लॉगिन करें।', 'error');
      proceedToCheckout(false);
      return;
    }

    const cleanedMobile = mobile.replace(/\D/g, '');
    if (!fullName.trim() || cleanedMobile.length < 10) {
      addToast('Please enter your full name and valid 10-digit mobile number.', 'error');
      return;
    }

    if (!houseAddress.trim() || !villageTown.trim() || !district.trim() || !state.trim() || pinCode.trim().length < 6) {
      addToast('Please complete your full address and 6-digit PIN code.', 'error');
      return;
    }

    setPaymentFailure(null);
    setIsSubmitting(true);
    let verifiedPayment:
      | { paymentProofToken: string; razorpayOrderId: string; razorpayPaymentId: string }
      | undefined = existingProof;

    try {
      const address: ShippingAddress = {
        fullName: fullName.trim(),
        mobile: cleanedMobile,
        ...(email.trim() ? { email: email.trim() } : {}),
        houseAddress: houseAddress.trim(),
        villageTown: villageTown.trim(),
        district: district.trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
        deliveryType
      };

      const computedShipping = shippingCharge;
      const computedTotal = Math.max(0, itemsTotal - discountAmount + computedShipping);

      const isOnlineMethod = paymentMethod === 'UPI' || paymentMethod === 'Online Payment';
      if (isOnlineMethod && computedTotal > 0 && !verifiedPayment) {
        verifiedPayment = await runRazorpayPayment(computedTotal, cleanedMobile);
      }

      setPaymentStageLabel('Saving Verified Order to Firestore...');
      const newOrder = await createOrder({
        customerName: fullName.trim(),
        customerMobile: cleanedMobile,
        ...(email.trim() ? { customerEmail: email.trim() } : {}),
        shippingAddress: address,
        items: checkoutItems.map((i) => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
          customization: i.customization
        })),
        subtotal: itemsTotal,
        discount: discountAmount,
        shipping: computedShipping,
        total: computedTotal,
        status: 'Pending',
        paymentMethod,
        paymentStatus: verifiedPayment ? 'Paid' : 'Pending',
        trackingNumber: `KYG-TRACK-${Math.floor(10000 + Math.random() * 90000)}`,
        ...(verifiedPayment ? { paymentProofToken: verifiedPayment.paymentProofToken } : {})
      });

      setCompletedOrder(newOrder);
    } catch (err) {
      const rzpErr = err as RazorpayClientError;
      const errMessage =
        err instanceof Error && err.message ? err.message : 'Payment or order placement failed.';

      if (errMessage.includes('Authentication required')) {
        return;
      }

      if (paymentMethod === 'UPI' || paymentMethod === 'Online Payment' || verifiedPayment) {
        setPaymentFailure({
          title:
            rzpErr.code === 'PAYMENT_CANCELLED'
              ? 'Payment Cancelled'
              : verifiedPayment
              ? 'Payment Verified, Order Save Failed'
              : 'Payment Failed',
          message: errMessage,
          code: rzpErr.code || (verifiedPayment ? 'ORDER_SAVE_FAILED' : 'PAYMENT_ERROR'),
          razorpayOrderId: verifiedPayment?.razorpayOrderId || rzpErr.razorpayOrderId,
          razorpayPaymentId: verifiedPayment?.razorpayPaymentId || rzpErr.razorpayPaymentId,
          stage: verifiedPayment ? 'order_save' : rzpErr.stage || 'checkout',
          pendingProofToken: verifiedPayment?.paymentProofToken
        });
      }
      addToast(errMessage, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeOrderPlacement();
  };

  if (isCustomerSessionChecking) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-2">
          <Lock className="w-8 h-8 text-[#2874f0] mx-auto animate-pulse" />
          <p className="text-sm font-bold text-slate-800">सत्यापन जाँचा जा रहा है...</p>
        </div>
      </div>
    );
  }

  if (!isCustomerAuthenticated && !completedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-3">
          <Lock className="w-10 h-10 text-[#2874f0] mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Checkout के लिए लॉगिन आवश्यक है</h2>
          <p className="text-xs text-slate-600">
            ऑर्डर करने से पहले कृपया अपने WhatsApp नंबर से 4-Digit OTP सत्यापित करें।
          </p>
          <button
            type="button"
            onClick={() => proceedToCheckout(false)}
            className="mt-2 px-6 py-2.5 bg-[#2874f0] hover:bg-sky-600 text-white font-bold rounded-lg text-xs"
          >
            WhatsApp OTP से लॉगिन करें
          </button>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0 && !completedOrder) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-xs space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Select a product to buy</h2>
          <p className="text-xs text-slate-500">
            Click "Buy Now" on any product to complete your order directly here.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('shop')}
            className="mt-2 px-6 py-2.5 bg-[#2874f0] text-white font-bold rounded-lg text-xs"
          >
            Browse Products
          </button>
        </div>
      </div>
    );
  }

  // PAYMENT FAILURE SCREEN
  if (paymentFailure && !completedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-3 sm:px-6 py-8 sm:py-12 text-center">
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-rose-200 shadow-md space-y-5">
          <div className="w-14 h-14 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <XCircle className="w-8 h-8" />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
              {paymentMode === 'test' ? 'Razorpay Test Payment Failed' : 'Payment Unsuccessful'}
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-3">
              {paymentFailure.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
              {paymentFailure.message}
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Attempted Amount:</span>
              <span className="font-bold text-slate-900">₹{finalTotal}</span>
            </div>
            {paymentFailure.code && (
              <div className="flex justify-between">
                <span className="text-slate-500">Error Code:</span>
                <span className="font-mono font-bold text-rose-700">{paymentFailure.code}</span>
              </div>
            )}
            {paymentFailure.razorpayOrderId && (
              <div className="flex justify-between">
                <span className="text-slate-500">Razorpay Order ID:</span>
                <span className="font-mono text-slate-800">{paymentFailure.razorpayOrderId}</span>
              </div>
            )}
            {paymentFailure.razorpayPaymentId && (
              <div className="flex justify-between">
                <span className="text-slate-500">Razorpay Payment ID:</span>
                <span className="font-mono font-bold text-slate-900">{paymentFailure.razorpayPaymentId}</span>
              </div>
            )}
          </div>

          {paymentFailure.stage === 'config' && (
            <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-900 text-left">
              <strong>Setup Tip:</strong> Add your Razorpay Test Key ID (<code>RAZORPAY_KEY_ID=rzp_test_...</code>) and Test Secret Key (<code>RAZORPAY_KEY_SECRET</code>) in server environment secrets to activate Razorpay Standard Checkout.
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            {paymentFailure.stage === 'order_save' &&
            paymentFailure.pendingProofToken &&
            paymentFailure.razorpayOrderId &&
            paymentFailure.razorpayPaymentId ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() =>
                  void executeOrderPlacement({
                    paymentProofToken: paymentFailure.pendingProofToken!,
                    razorpayOrderId: paymentFailure.razorpayOrderId!,
                    razorpayPaymentId: paymentFailure.razorpayPaymentId!
                  })
                }
                className="flex-1 py-3 bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{isSubmitting ? paymentStageLabel : 'Retry Saving Order'}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void executeOrderPlacement()}
                  className="flex-1 py-3 bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{isSubmitting ? paymentStageLabel : `Retry Payment (₹${finalTotal})`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('COD');
                    setPaymentFailure(null);
                  }}
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-lg"
                >
                  Switch to Cash on Delivery (COD)
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setPaymentFailure(null)}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
          >
            Back to Checkout Details
          </button>
        </div>
      </div>
    );
  }

  // ORDER & PAYMENT SUCCESS STATE
  if (completedOrder) {
    const isPaidOnline = completedOrder.paymentStatus === 'Paid';
    const invoiceNo = getOrderInvoiceNumber(completedOrder);
    const whatsappNum = (storeSettings.whatsappNumber || STORE_INFO.whatsapp).replace(/\D/g, '').slice(-10);

    return (
      <div className="max-w-2xl mx-auto px-3 sm:px-6 py-8 sm:py-12 text-center">
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-slate-200 shadow-md space-y-5">
          <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {isPaidOnline ? 'Payment Successful & Order Confirmed' : 'Order Confirmed & Received'}
              </span>
              {isPaidOnline && completedOrder.paymentMode === 'test' && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                  Razorpay Test Mode
                </span>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-3">
              Thank You, {completedOrder.customerName}!
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {isPaidOnline
                ? 'Your Razorpay payment signature has been verified, invoice generated, and order saved in Firestore.'
                : 'Your order and automatic invoice have been generated and sent to our Rajpur Rohtas team.'}
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 text-left text-xs space-y-2">
            <div className="flex justify-between font-bold">
              <span className="text-slate-500">Order ID:</span>
              <span className="text-slate-900 font-mono text-sm">{completedOrder.id}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span className="text-slate-500">Invoice Number:</span>
              <span className="text-[#2563EB] font-mono">{invoiceNo}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method:</span>
              <span className="text-slate-900 font-semibold">
                {completedOrder.paymentMethod} ({completedOrder.paymentStatus})
              </span>
            </div>
            {completedOrder.razorpayPaymentId && (
              <div className="flex justify-between">
                <span className="text-slate-500">Razorpay Payment ID:</span>
                <span className="text-emerald-700 font-mono font-bold">
                  {completedOrder.razorpayPaymentId}
                </span>
              </div>
            )}
            {completedOrder.razorpayOrderId && (
              <div className="flex justify-between">
                <span className="text-slate-500">Razorpay Order ID:</span>
                <span className="text-slate-800 font-mono">
                  {completedOrder.razorpayOrderId}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Delivery Address:</span>
              <span className="text-slate-900 font-medium text-right max-w-xs">
                {completedOrder.shippingAddress.houseAddress}, {completedOrder.shippingAddress.villageTown},{' '}
                {completedOrder.shippingAddress.district} – {completedOrder.shippingAddress.pinCode}
              </span>
            </div>
            <div className="flex justify-between font-bold border-t border-slate-200 pt-2 text-sm">
              <span>{isPaidOnline ? 'Total Paid:' : 'Total Payable:'}</span>
              <span className="text-emerald-700">₹{completedOrder.total}</span>
            </div>
          </div>

          {/* Automatic Invoice Download & Print Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setIsInvoiceModalOpen(true)}
              className="py-2.5 px-4 bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2 shadow-xs"
            >
              <FileText className="w-4 h-4" />
              <span>View / Print Invoice</span>
            </button>
            <button
              type="button"
              onClick={() => downloadInvoicePdf(completedOrder, storeSettings)}
              className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2 shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>Download Invoice PDF</span>
            </button>
          </div>

          <div className="p-3 bg-sky-50 rounded-lg border border-sky-200 text-xs text-slate-800 text-left flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#2874f0] shrink-0 mt-0.5" />
            <div>
              <strong>What happens next?</strong>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Our team will review your order and contact you on WhatsApp (
                <strong>{completedOrder.customerMobile}</strong>) for design confirmation before printing.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setActiveTab('track-order')}
              className="flex-1 py-3 bg-[#0f172a] hover:bg-[#172554] text-white font-bold text-xs sm:text-sm rounded-lg"
            >
              Track Order Status ({completedOrder.id})
            </button>

            <button
              type="button"
              onClick={() => {
                const encoded = encodeURIComponent(
                  `Namaste Klassy Print! I just placed Order #${completedOrder.id} (Invoice ${invoiceNo}) on the website for ₹${completedOrder.total}${completedOrder.razorpayPaymentId ? ` (Paid via Razorpay ID: ${completedOrder.razorpayPaymentId})` : ''}. Please confirm!`
                );
                window.open(`https://wa.me/91${whatsappNum}?text=${encoded}`, '_blank');
              }}
              className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-lg flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Confirm on WhatsApp</span>
            </button>
          </div>
        </div>

        {isInvoiceModalOpen && (
          <OrderDocumentsModal
            order={completedOrder}
            initialMode="invoice"
            allowedModes={['invoice']}
            onClose={() => setIsInvoiceModalOpen(false)}
          />
        )}
      </div>
    );
  }

  const payableAmount = finalTotal;

  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-4 sm:py-6">
      <button
        type="button"
        onClick={() => setActiveTab('shop')}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#2874f0] mb-3"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </button>

      <h1 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight mb-4">
        Express Checkout
      </h1>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white rounded-lg p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#2874f0]" />
              1. Customer &amp; Delivery Address
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Aman Kumar"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mobile Number (WhatsApp) *</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="e.g. 9905542661"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-bold text-slate-700 block mb-1">Complete Street / House / Landmark Address *</label>
                <input
                  type="text"
                  required
                  value={houseAddress}
                  onChange={(e) => setHouseAddress(e.target.value)}
                  placeholder="e.g. Near High School Chowk, Ward No. 3"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Village / Town *</label>
                <input
                  type="text"
                  required
                  value={villageTown}
                  onChange={(e) => setVillageTown(e.target.value)}
                  placeholder="e.g. Rajpur"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="e.g. Rohtas"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Bihar"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="802219"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden font-medium"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 sm:p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-extrabold text-sm sm:text-base text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-[#2874f0]" />
                2. Payment Option (COD / Razorpay)
              </h3>
              <div className="flex items-center gap-2">
                {onlinePaymentEnabled && paymentMode === 'test' && (
                  <span className="text-[10px] font-bold uppercase tracking-wide text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded">
                    Razorpay Test Mode
                  </span>
                )}
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-emerald-600" />
                  Secure Checkout
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              <div
                onClick={() => setPaymentMethod('COD')}
                className={`cursor-pointer p-3.5 rounded-lg border-2 transition-all ${
                  paymentMethod === 'COD' ? 'border-[#2874f0] bg-sky-50/40' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Banknote className="w-4 h-4 text-emerald-700" />
                  <div>
                    <span className="font-bold text-xs sm:text-sm text-slate-900">Cash on Delivery (COD)</span>
                    <p className="text-[11px] text-slate-500">Pay cash upon delivery</p>
                  </div>
                </div>
              </div>

              <div
                onClick={() => setPaymentMethod('UPI')}
                className={`cursor-pointer p-3.5 rounded-lg border-2 transition-all ${
                  paymentMethod === 'UPI' ? 'border-[#2874f0] bg-sky-50/40' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#2874f0]" />
                    <span className="font-bold text-xs sm:text-sm text-slate-900">Razorpay UPI (Google Pay / PhonePe / Paytm)</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                    Instant
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mb-2">Pay safely via Razorpay Standard Checkout</p>

                {paymentMethod === 'UPI' && (
                  <div className="pt-2 border-t border-sky-200 flex flex-wrap items-center gap-1.5 text-xs">
                    {['phonepe', 'gpay', 'paytm', 'other'].map((app) => (
                      <button
                        type="button"
                        key={app}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedUpiApp(app as typeof selectedUpiApp);
                        }}
                        className={`px-2.5 py-1 rounded font-bold uppercase text-[10px] ${
                          selectedUpiApp === app
                            ? 'bg-[#0f172a] text-white'
                            : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {app}
                      </button>
                    ))}
                    <div className="w-full mt-1.5">
                      <input
                        type="text"
                        placeholder="Enter UPI ID (optional)"
                        value={upiId}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:border-[#2874f0] outline-hidden"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div
                onClick={() => setPaymentMethod('Online Payment')}
                className={`cursor-pointer p-3.5 rounded-lg border-2 transition-all ${
                  paymentMethod === 'Online Payment'
                    ? 'border-[#2874f0] bg-sky-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-[#0f172a]" />
                    <div>
                      <span className="font-bold text-xs sm:text-sm text-slate-900">
                        Razorpay Standard Checkout (Cards, UPI, Netbanking &amp; Wallets)
                      </span>
                      <p className="text-[11px] text-slate-500">Visa, Mastercard, RuPay, UPI QR &amp; Netbanking</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {(paymentMethod === 'UPI' || paymentMethod === 'Online Payment') && !onlinePaymentEnabled && (
              <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                <strong>Razorpay Keys Pending:</strong> Configure <code>RAZORPAY_KEY_ID</code> (Test Key <code>rzp_test_...</code>) and <code>RAZORPAY_KEY_SECRET</code> in server Environment Secrets to open Razorpay Standard Checkout.
              </div>
            )}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-4 bg-white rounded-lg p-4 sm:p-5 border border-slate-200 shadow-xs space-y-4 lg:sticky lg:top-20">
          <h3 className="font-extrabold text-base text-slate-900 pb-2.5 border-b border-slate-100">
            Order Summary ({itemsCount} {itemsCount === 1 ? 'item' : 'items'})
          </h3>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {checkoutItems.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 text-xs">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-12 h-12 rounded object-cover border border-slate-200 bg-white shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">{item.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex items-center border border-slate-200 rounded bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, -1)}
                        className="px-1.5 py-0.5 font-bold text-slate-700 hover:bg-white"
                      >
                        -
                      </button>
                      <span className="px-2 font-bold text-slate-900">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, 1)}
                        className="px-1.5 py-0.5 font-bold text-slate-700 hover:bg-white"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-slate-500 text-[11px]">× ₹{item.price}</span>
                  </div>
                  {item.customization?.customText && (
                    <p className="text-[10px] text-[#2874f0] truncate font-semibold mt-0.5">
                      “{item.customization.customText}”
                    </p>
                  )}
                </div>
                <span className="font-bold text-slate-900 shrink-0">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold text-slate-900">₹{itemsTotal}</span>
            </div>

            {appliedCoupon && (
              <div className="flex justify-between text-emerald-700 font-bold">
                <span>
                  Coupon ({appliedCoupon.code})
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
              <span className="text-sm font-black text-slate-900">Total Payable</span>
              <span className="text-xl font-black text-slate-950">₹{payableAmount}</span>
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              disabled={isSubmitting}
              id="confirm-place-order-btn"
              className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 text-white font-extrabold text-xs sm:text-sm rounded-lg shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>{paymentStageLabel}</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {paymentMethod === 'UPI' || paymentMethod === 'Online Payment'
                      ? `Pay ₹${payableAmount} via Razorpay`
                      : `Confirm & Place Order (₹${payableAmount})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
