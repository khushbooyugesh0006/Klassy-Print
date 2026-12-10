import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Package,
  Heart,
  MapPin,
  LogOut,
  ShoppingBag,
  Check,
  Phone,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  KeyRound,
  Send,
  ArrowLeft,
  Clock,
  MessageCircle,
  FileText,
  Download
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ProductCard } from '../products/ProductCard';
import { AccountSubTab, Order } from '../../types';
import { OrderDocumentsModal } from '../common/OrderDocumentsModal';
import { downloadInvoicePdf, getOrderInvoiceNumber } from '../../utils/documentPdf';
import { STORE_INFO } from '../../data/mockData';
import { apiUrl, API_FETCH_CREDENTIALS } from '../../utils/api';

export const UserAccountPage: React.FC = () => {
  const {
    user,
    findRegisteredUser,
    login,
    logout,
    orders,
    wishlist,
    products,
    startBuyNow,
    setActiveTab,
    setSelectedProductId,
    accountSubTab,
    setAccountSubTab,
    postLoginRedirect,
    clearPostLoginRedirect,
    storeSettings,
    addToast
  } = useApp();

  const [invoiceOrder, setInvoiceOrder] = useState<Order | null>(null);

  // Multi-step Authentication State: 'enter-mobile' | 'verify-otp'
  const [authStep, setAuthStep] = useState<'enter-mobile' | 'verify-otp'>('enter-mobile');
  const [mobileNumber, setMobileNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [isExistingUser, setIsExistingUser] = useState(false);

  // 4-Digit OTP State (Server-verified WhatsApp OTP flow)
  const [otpChallengeId, setOtpChallengeId] = useState<string>('');
  const [whatsappOtpUrl, setWhatsappOtpUrl] = useState<string>('');
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '']);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [resendTimer, setResendTimer] = useState<number>(30);
  const [isResendDisabled, setIsResendDisabled] = useState<boolean>(true);
  const [isSubmittingOtp, setIsSubmittingOtp] = useState<boolean>(false);

  const otpInputRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null)
  ];

  // Check if mobile is already registered as user types
  useEffect(() => {
    const clean = mobileNumber.replace(/\D/g, '');
    if (clean.length === 10) {
      const existing = findRegisteredUser(clean);
      if (existing) {
        setIsExistingUser(true);
        setFullName(existing.name);
      } else {
        setIsExistingUser(false);
      }
    } else {
      setIsExistingUser(false);
    }
  }, [mobileNumber, findRegisteredUser]);

  // Resend Timer Countdown
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (authStep === 'verify-otp' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    } else if (resendTimer === 0) {
      setIsResendDisabled(false);
    }
    return () => clearInterval(interval);
  }, [authStep, resendTimer]);

  // Handle Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError(null);

    const cleanMobile = mobileNumber.replace(/\D/g, '');
    if (cleanMobile.length !== 10) {
      setOtpError('कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें (Please enter a valid 10-digit mobile number)');
      return;
    }

    if (!isExistingUser && !fullName.trim()) {
      setOtpError('कृपया रजिस्ट्रेशन के लिए अपना नाम दर्ज करें (Please enter your name)');
      return;
    }

    setIsSubmittingOtp(true);
    try {
      const res = await fetch(apiUrl('/api/customer-auth/request-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: API_FETCH_CREDENTIALS,
        body: JSON.stringify({
          mobile: cleanMobile,
          name: fullName.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.challengeId || !data?.whatsappUrl) {
        setOtpError(
          typeof data?.error === 'string'
            ? data.error
            : 'OTP भेजने में समस्या आई। कृपया पुनः प्रयास करें।'
        );
        return;
      }

      setOtpChallengeId(String(data.challengeId));
      setWhatsappOtpUrl(String(data.whatsappUrl));
      setOtpDigits(['', '', '', '']);
      setAuthStep('verify-otp');
      setResendTimer(30);
      setIsResendDisabled(true);

      console.info(`[Klassy Print Gateway] OTP dispatched to +91 ${cleanMobile}`);
      addToast(`4 अंकों का OTP आपके नंबर +91 ${cleanMobile} पर भेजा गया है।`, 'success');

      setTimeout(() => {
        otpInputRefs[0].current?.focus();
      }, 150);
    } catch {
      setOtpError('सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।');
    } finally {
      setIsSubmittingOtp(false);
    }
  };

  // Handle Resend OTP
  const handleResendOtp = async () => {
    if (isResendDisabled || isSubmittingOtp) return;
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    if (cleanMobile.length !== 10) return;

    setIsSubmittingOtp(true);
    setOtpError(null);
    try {
      const res = await fetch(apiUrl('/api/customer-auth/request-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: API_FETCH_CREDENTIALS,
        body: JSON.stringify({
          mobile: cleanMobile,
          name: fullName.trim()
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.challengeId || !data?.whatsappUrl) {
        setOtpError(
          typeof data?.error === 'string'
            ? data.error
            : 'OTP पुनः भेजने में समस्या आई।'
        );
        return;
      }

      setOtpChallengeId(String(data.challengeId));
      setWhatsappOtpUrl(String(data.whatsappUrl));
      setOtpDigits(['', '', '', '']);
      setOtpError(null);
      setResendTimer(30);
      setIsResendDisabled(true);
      addToast(`नया 4 अंकों का OTP आपके मोबाइल +91 ${cleanMobile} पर पुनः भेजा गया है।`, 'info');

      setTimeout(() => {
        otpInputRefs[0].current?.focus();
      }, 150);
    } catch {
      setOtpError('सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।');
    } finally {
      setIsSubmittingOtp(false);
    }
  };

  // Handle OTP digit typing
  const handleOtpDigitChange = (index: number, value: string) => {
    setOtpError(null);
    const cleaned = value.replace(/\D/g, '');

    if (cleaned.length >= 4) {
      const four = cleaned.slice(0, 4).split('');
      setOtpDigits(four);
      otpInputRefs[3].current?.focus();
      return;
    }

    const single = cleaned.slice(-1);
    const updated = [...otpDigits];
    updated[index] = single;
    setOtpDigits(updated);

    if (single && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  // Handle Strict OTP Verification & Open Account (or Redirect Back to Product/Checkout)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredCode = otpDigits.join('');

    if (enteredCode.length !== 4) {
      setOtpError('कृपया सभी 4 अंक दर्ज करें (Please enter all 4 digits)');
      return;
    }

    if (!otpChallengeId) {
      setOtpError('OTP सत्र समाप्त हो गया है। कृपया पुनः OTP भेजें।');
      return;
    }

    setIsSubmittingOtp(true);
    setOtpError(null);
    try {
      const res = await fetch(apiUrl('/api/customer-auth/verify-otp'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: API_FETCH_CREDENTIALS,
        body: JSON.stringify({
          challengeId: otpChallengeId,
          otp: enteredCode
        })
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.authenticated || !data?.token || !data?.sessionId) {
        const msg =
          typeof data?.error === 'string'
            ? data.error
            : 'गलत OTP! कृपया सही 4 अंकों का OTP दर्ज करें जो आपके नंबर पर भेजा गया है।';
        setOtpError(msg);
        addToast('गलत OTP! कृपया पुनः प्रयास करें।', 'error');
        return;
      }

      const cleanMobile = String(data.mobile || mobileNumber).replace(/\D/g, '');
      login(cleanMobile, fullName.trim() || data.name || undefined, {
        token: String(data.token),
        sessionId: String(data.sessionId)
      });
      setAuthStep('enter-mobile');
      setOtpDigits(['', '', '', '']);
      setOtpChallengeId('');
      setWhatsappOtpUrl('');
      setAccountSubTab('orders');
    } catch {
      setOtpError('सत्यापन के दौरान सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।');
      addToast('OTP सत्यापन विफल रहा।', 'error');
    } finally {
      setIsSubmittingOtp(false);
    }
  };

  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));
  const userOrders = orders;

  const handleReorder = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order || order.items.length === 0) return;
    const firstItem = order.items[0];
    const matchedProduct = products.find((p) => p.id === firstItem.productId);
    if (matchedProduct) {
      startBuyNow(matchedProduct, {
        quantity: firstItem.quantity,
        customization: firstItem.customization
      });
      return;
    }
    addToast('This product is no longer listed in the catalog.', 'info');
  };

  // If browsing Wishlist directly via Header / Bottom Nav while logged out
  if (!user && accountSubTab === 'wishlist') {
    return (
      <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-4 sm:py-6 space-y-4">
        <div className="bg-white rounded-lg border border-slate-200 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
                My Wishlist ({wishlistProducts.length})
              </h1>
              <p className="text-[11px] text-slate-500">
                Sign in with 4-digit Mobile OTP to sync orders and saved addresses
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAccountSubTab('orders')}
            className="px-4 py-2 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white font-bold text-xs shadow-xs"
          >
            Login with Mobile OTP
          </button>
        </div>

        {wishlistProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {wishlistProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg p-8 text-center border border-slate-200">
            <Heart className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-slate-800">Your wishlist is empty</p>
            <p className="text-xs text-slate-500 mt-1">Tap the heart icon on any product to save it here.</p>
            <button
              onClick={() => setActiveTab('shop')}
              className="mt-4 px-5 py-2 bg-[#2874f0] text-white font-bold rounded-lg text-xs"
            >
              Browse Gifts
            </button>
          </div>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW: IF USER NOT LOGGED IN -> STRICT 4-DIGIT MOBILE OTP LOGIN
  // -------------------------------------------------------------
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-3 py-6 sm:py-12">
        {postLoginRedirect && (
          <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950 flex items-start justify-between gap-2 shadow-xs">
            <div className="space-y-0.5">
              <span className="font-extrabold block text-amber-900">
                Checkout जारी रखने के लिए लॉगिन आवश्यक है
              </span>
              <span className="text-[11px] text-amber-800 block">
                WhatsApp OTP सत्यापित करने के बाद आप सीधे{' '}
                <strong>{postLoginRedirect.productName || 'Checkout'}</strong> पर वापस पहुँच जाएंगे।
              </span>
            </div>
            {postLoginRedirect.productId && (
              <button
                type="button"
                onClick={() => {
                  const prodId = postLoginRedirect.productId;
                  clearPostLoginRedirect();
                  if (prodId) {
                    setSelectedProductId(prodId);
                    setActiveTab('product-detail');
                  }
                }}
                className="shrink-0 text-[11px] font-bold text-[#2874f0] hover:underline whitespace-nowrap pt-0.5"
              >
                प्रोडक्ट पर वापस जाएँ
              </button>
            )}
          </div>
        )}

        <div className="bg-white rounded-xl p-5 sm:p-7 border border-slate-200 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0f172a] via-[#2874f0] to-sky-400" />

          {/* STEP 1: ENTER MOBILE NUMBER */}
          {authStep === 'enter-mobile' && (
            <div className="space-y-5">
              <div className="text-center space-y-2.5">
                <img
                  src={storeSettings.businessLogo || STORE_INFO.logo}
                  alt={storeSettings.businessName || STORE_INFO.name}
                  className="w-16 h-16 rounded-2xl bg-white border border-slate-200 object-contain p-1.5 mx-auto shadow-xs"
                />

                <div>
                  <h1 className="text-xl font-black text-slate-900 tracking-tight">
                    कस्टमर लॉगिन / रजिस्ट्रेशन
                  </h1>
                  <p className="text-xs text-slate-500 mt-1">
                    अपना 10 अंकों का मोबाइल नंबर दर्ज करें। आपके नंबर पर 4 अंकों का OTP भेजा जाएगा।
                  </p>
                </div>
              </div>

              <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-lg text-xs text-slate-900 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2874f0] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">100% सुरक्षित और पासवर्ड-मुक्त</span>
                  <span className="text-[11px] text-slate-600">
                    केवल 4-Digit OTP सत्यापन के बाद ही खाता खुलेगा।
                  </span>
                </div>
              </div>

              <form onSubmit={handleSendOtp} className="space-y-3.5 text-left">
                <div>
                  <label className="font-bold text-xs text-slate-800 block mb-1">
                    मोबाइल नंबर (10 Digit Mobile Number) *
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 text-xs font-black text-slate-500 select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, ''))}
                      className="w-full pl-11 pr-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/20 outline-hidden font-bold text-slate-900 text-sm tracking-wide"
                      placeholder="9905542661"
                      id="customer-mobile-input"
                      autoFocus
                    />
                  </div>
                  {mobileNumber.length > 0 && mobileNumber.length < 10 && (
                    <p className="text-[11px] text-[#2874f0] mt-1">
                      कृपया पूरे 10 अंक लिखें ({10 - mobileNumber.length} अंक बाकी)
                    </p>
                  )}
                  {isExistingUser && (
                    <p className="text-[11px] text-emerald-700 font-semibold mt-1 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      पंजीकृत ग्राहक मिला: <strong>{fullName}</strong>
                    </p>
                  )}
                </div>

                {!isExistingUser && (
                  <div>
                    <label className="font-bold text-xs text-slate-800 block mb-1">
                      आपका पूरा नाम (Your Full Name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/20 outline-hidden font-medium text-slate-900 text-sm"
                      placeholder="उदा. अमन कुमार / राहुल सिंह"
                      id="customer-name-input"
                    />
                  </div>
                )}

                {otpError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  id="send-otp-button"
                  disabled={mobileNumber.length !== 10 || isSubmittingOtp}
                  className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg text-sm shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>{isSubmittingOtp ? 'OTP भेजा जा रहा है...' : '4 अंकों का OTP भेजें (Send 4-Digit OTP)'}</span>
                </button>
              </form>
            </div>
          )}

          {/* STEP 2: ENTER & VERIFY 4-DIGIT OTP */}
          {authStep === 'verify-otp' && (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => {
                  setAuthStep('enter-mobile');
                  setOtpError(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>नंबर बदलें (Change Mobile)</span>
              </button>

              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-sky-50 border border-sky-200 text-[#2874f0] flex items-center justify-center mx-auto">
                  <KeyRound className="w-7 h-7" />
                </div>

                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  4 अंकों का OTP दर्ज करें
                </h2>
                <p className="text-xs text-slate-600">
                  हमने <strong>+91 {mobileNumber}</strong> पर 4 अंकों का सत्यापन कोड भेजा है।
                </p>
              </div>

              <div className="p-3 bg-sky-50/70 border border-sky-200 rounded-lg text-left space-y-2.5">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs text-slate-800">
                    <span className="font-bold block text-slate-900">
                      OTP आपके नंबर +91 {mobileNumber} पर भेज दिया गया है
                    </span>
                    <span className="text-[11px] text-slate-600 mt-0.5 block">
                      सुरक्षा कारणों से OTP वेबसाइट स्क्रीन पर नहीं दिखाया जाता है।
                    </span>
                  </div>
                </div>

                <a
                  href={whatsappOtpUrl || `https://wa.me/91${mobileNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>अपने WhatsApp पर OTP प्राप्त करें (+91 {mobileNumber})</span>
                </a>
              </div>

              <form onSubmit={handleVerifyOtp} className="space-y-4 text-center">
                <div>
                  <label className="font-bold text-xs text-slate-700 block mb-2.5">
                    4-Digit Verification Code
                  </label>

                  <div className="flex items-center justify-center gap-2 sm:gap-3">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={otpInputRefs[index]}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpDigitChange(index, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(index, e)}
                        className={`w-11 h-12 sm:w-14 sm:h-14 text-center text-xl font-black rounded-lg border-2 outline-hidden transition-all ${
                          otpError
                            ? 'border-rose-500 bg-rose-50/40 text-rose-900'
                            : digit
                            ? 'border-[#2874f0] bg-sky-50/40 text-slate-950'
                            : 'border-slate-300 bg-slate-50 focus:border-[#2874f0] focus:bg-white text-slate-900'
                        }`}
                        id={`otp-digit-${index}`}
                      />
                    ))}
                  </div>
                </div>

                {otpError && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center justify-center gap-2 font-medium">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{otpError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  id="verify-otp-button"
                  disabled={otpDigits.join('').length !== 4 || isSubmittingOtp}
                  className="w-full py-3 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg text-sm shadow-sm transition-all flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSubmittingOtp ? 'सत्यापित हो रहा है...' : 'सत्यापित करें और खाता खोलें (Verify & Login)'}</span>
                </button>

                <div className="pt-1 text-xs text-slate-500 flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {resendTimer > 0 ? (
                      <span>पुनः कोड भेजें: <strong>{resendTimer}s</strong> में</span>
                    ) : (
                      <span>कोड नहीं मिला?</span>
                    )}
                  </span>

                  <button
                    type="button"
                    disabled={isResendDisabled}
                    onClick={handleResendOtp}
                    className="font-bold text-[#2874f0] hover:text-sky-700 disabled:text-slate-400 disabled:cursor-not-allowed underline"
                  >
                    फिर से OTP भेजें
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // VIEW: AUTHENTICATED CUSTOMER DASHBOARD (NO EMAIL FIELD / HEAD)
  // -------------------------------------------------------------
  return (
    <div className="max-w-7xl mx-auto px-2.5 sm:px-4 py-4 sm:py-6">
      {/* Top Banner with User Card (No Email) */}
      <div className="bg-gradient-to-r from-[#0f172a] to-[#172554] text-white rounded-xl p-4 sm:p-6 mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#2874f0] text-white flex items-center justify-center font-black text-xl shadow-sm">
            {user.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-black">{user.name}</h1>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1">
                <Check className="w-3 h-3 text-emerald-400" />
                OTP Verified
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 flex items-center gap-2">
              <span className="flex items-center gap-1 font-bold text-sky-300">
                <Phone className="w-3 h-3 text-emerald-400" />
                +91 {user.mobile}
              </span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-300">Klassy Print Customer</span>
            </p>
          </div>
        </div>

        <button
          onClick={logout}
          id="customer-signout-btn"
          className="px-3.5 py-2 rounded-lg bg-white/10 hover:bg-rose-600/80 text-white text-xs font-bold flex items-center gap-1.5 transition-colors border border-white/15"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>लॉगआउट (Sign Out)</span>
        </button>
      </div>

      {/* Account Sub-Tabs Navigation */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 mb-4 overflow-x-auto scrollbar-none">
        {[
          { id: 'orders', label: 'My Orders', icon: Package, count: userOrders.length },
          { id: 'wishlist', label: 'Saved Wishlist', icon: Heart, count: wishlist.length },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin, count: user.savedAddresses.length },
          { id: 'profile', label: 'Account Settings', icon: User, count: null }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = accountSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setAccountSubTab(tab.id as AccountSubTab)}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-[#2874f0] text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.count !== null && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    isActive ? 'bg-white text-[#2874f0]' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: ORDERS */}
      {accountSubTab === 'orders' && (
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            Your Order History
          </h2>

          {userOrders.length > 0 ? (
            <div className="space-y-3">
              {userOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-lg p-4 border border-slate-200 shadow-xs space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-slate-100 gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-sm text-slate-900">#{order.id}</span>
                        <span className="bg-sky-50 text-[#2874f0] border border-sky-200 text-[10px] font-bold px-2 py-0.5 rounded">
                          {order.status}
                        </span>
                        <span className="text-[10px] font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {getOrderInvoiceNumber(order)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Placed on{' '}
                        {new Date(order.date).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setInvoiceOrder(order)}
                        className="px-2.5 py-1.5 rounded-lg border border-sky-200 bg-sky-50 hover:bg-sky-100 text-[#2563EB] text-xs font-bold inline-flex items-center gap-1"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Invoice</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadInvoicePdf(order, storeSettings)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1"
                        title="Download PDF Invoice"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('track-order')}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold"
                      >
                        Track Status
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorder(order.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#2874f0] hover:bg-sky-600 text-white text-xs font-bold flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reorder</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 p-2 bg-slate-50 rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-12 h-12 rounded object-contain border border-slate-200 bg-white p-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-xs text-slate-900 truncate">{item.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {item.quantity} × ₹{item.price}
                          </p>
                          {item.customization?.customText && (
                            <p className="text-[10px] text-[#2874f0] font-semibold truncate">
                              "{item.customization.customText}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex justify-between items-center text-xs font-bold border-t border-slate-100">
                    <span className="text-slate-500">
                      Total: ₹{order.total} ({order.paymentMethod})
                    </span>
                    <span className="text-emerald-700">Payment: {order.paymentStatus}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg p-8 text-center border border-slate-200">
              <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-slate-800">No orders placed yet</p>
              <p className="text-xs text-slate-500 mt-1">Start shopping customized photo gifts and designs.</p>
              <button
                onClick={() => setActiveTab('shop')}
                className="mt-4 px-5 py-2 bg-[#2874f0] text-white font-bold rounded-lg text-xs"
              >
                Start Shopping
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: WISHLIST */}
      {accountSubTab === 'wishlist' && (
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            Your Saved Wishlist ({wishlistProducts.length})
          </h2>

          {wishlistProducts.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
              {wishlistProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg p-8 text-center border border-slate-200">
              <Heart className="w-10 h-10 text-slate-300 mx-auto mb-2.5" />
              <p className="text-sm font-bold text-slate-800">Your wishlist is empty</p>
              <p className="text-xs text-slate-500 mt-1">Tap the heart icon on any custom gift to save it for later.</p>
              <button
                onClick={() => setActiveTab('shop')}
                className="mt-4 px-5 py-2 bg-[#2874f0] text-white font-bold rounded-lg text-xs"
              >
                Browse Gifts
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: ADDRESSES */}
      {accountSubTab === 'addresses' && (
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            Saved Delivery Addresses
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {user.savedAddresses.map((addr, idx) => (
              <div key={idx} className="bg-white rounded-lg p-4 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-sm text-slate-900">{addr.fullName}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">
                    Default Address
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {addr.houseAddress}, {addr.villageTown}, {addr.district}, {addr.state} – {addr.pinCode}
                </p>
                <p className="text-xs text-slate-500">Phone: +91 {addr.mobile}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: PROFILE (NO EMAIL FIELD) */}
      {accountSubTab === 'profile' && (
        <div className="bg-white rounded-lg p-5 border border-slate-200 max-w-xl space-y-3.5 text-xs">
          <h2 className="text-base font-extrabold text-slate-900">
            Customer Profile Information
          </h2>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Full Name</label>
            <input
              type="text"
              readOnly
              value={user.name}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-bold text-slate-900"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Mobile Number (Verified via 4-Digit OTP)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={`+91 ${user.mobile}`}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 font-bold text-emerald-700"
              />
              <span className="px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">
                VERIFIED
              </span>
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Account Role</label>
            <input
              type="text"
              readOnly
              value="Verified Retail Customer (Klassy Print)"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
            />
          </div>
        </div>
      )}

      {invoiceOrder && (
        <OrderDocumentsModal
          order={invoiceOrder}
          initialMode="invoice"
          allowedModes={['invoice']}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </div>
  );
};
