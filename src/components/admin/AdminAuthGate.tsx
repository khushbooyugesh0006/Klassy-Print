import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Phone,
  KeyRound,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Send,
  Clock,
  RefreshCw,
  LogOut,
  ArrowRight
} from 'lucide-react';
import { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import {
  auth,
  ADMIN_EMAIL,
  ADMIN_PHONE_DIGITS,
  isAuthorizedAdminEmail,
  isAuthorizedAdminPhone,
  isAuthorizedAdminUser,
  isUnverifiedAdminEmailUser,
  signInAdminWithEmailPassword,
  signInAdminWithGoogle,
  sendAdminEmailVerification,
  sendAdminPasswordResetEmail,
  createAdminRecaptchaVerifier,
  sendAdminPhoneOtp,
  setOrUpdatePasswordAfterPhoneVerification,
  signOutFirebase,
  validatePasswordStrength,
  mapFirebaseAuthError
} from '../../firebase';
import { useApp } from '../../context/AppContext';
import { STORE_INFO } from '../../data/mockData';
import {
  checkRateLimit,
  recordRateLimitAttempt,
  clearRateLimit
} from '../../utils/rateLimiter';

type LoginMethod = 'email' | 'phone';
type AuthViewMode = 'login' | 'forgot-password';
type RecoveryMethod = 'email' | 'phone';

const RL_LOGIN_KEY = 'klassy_rl_admin_login';
const RL_OTP_KEY = 'klassy_rl_admin_otp';
const RL_OTP_VERIFY_KEY = 'klassy_rl_admin_otp_verify';
const RL_RESET_KEY = 'klassy_rl_admin_reset';

export const AdminAuthGate: React.FC = () => {
  const {
    firebaseUser,
    isAuthReady,
    storeSettings,
    setActiveTab,
    setIsCompletingAdminRecovery,
    addToast
  } = useApp();

  const [viewMode, setViewMode] = useState<AuthViewMode>('login');
  const [loginMethod, setLoginMethod] = useState<LoginMethod>('email');
  const [recoveryMethod, setRecoveryMethod] = useState<RecoveryMethod>('email');

  // Email + Password state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Phone + OTP Login state
  const [phoneInput, setPhoneInput] = useState('');
  const [otpStep, setOtpStep] = useState<'enter-phone' | 'verify-otp'>('enter-phone');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [otpResendTimer, setOtpResendTimer] = useState(0);

  // Forgot Password (Email) state
  const [resetEmailInput, setResetEmailInput] = useState('');
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [resetCooldown, setResetCooldown] = useState(0);

  // Forgot Password (Mobile OTP Recovery) state
  const [recoveryPhoneInput, setRecoveryPhoneInput] = useState('');
  const [recoveryStep, setRecoveryStep] = useState<'enter-phone' | 'verify-otp' | 'set-password' | 'success'>('enter-phone');
  const [recoveryOtpCode, setRecoveryOtpCode] = useState('');
  const [recoveryConfirmation, setRecoveryConfirmation] = useState<ConfirmationResult | null>(null);
  const [recoveryResendTimer, setRecoveryResendTimer] = useState(0);
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');
  const [showRecoveryPass, setShowRecoveryPass] = useState(false);
  const [showRecoveryConfirmPass, setShowRecoveryConfirmPass] = useState(false);
  const [recoveryConflictHint, setRecoveryConflictHint] = useState(false);

  // General UI status
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [verifyEmailCooldown, setVerifyEmailCooldown] = useState(0);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const resetRecaptcha = () => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // ignore clear error
      }
      recaptchaRef.current = null;
    }
    const container = document.getElementById('admin-recaptcha-container');
    if (container) container.innerHTML = '';
  };

  useEffect(() => {
    return () => {
      resetRecaptcha();
    };
  }, []);

  // Countdown timers
  useEffect(() => {
    if (otpResendTimer <= 0 && recoveryResendTimer <= 0 && resetCooldown <= 0 && verifyEmailCooldown <= 0) {
      return;
    }
    const timer = setInterval(() => {
      setOtpResendTimer((t) => (t > 0 ? t - 1 : 0));
      setRecoveryResendTimer((t) => (t > 0 ? t - 1 : 0));
      setResetCooldown((t) => (t > 0 ? t - 1 : 0));
      setVerifyEmailCooldown((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpResendTimer, recoveryResendTimer, resetCooldown, verifyEmailCooldown]);

  const clearMessages = () => {
    setErrorMessage(null);
    setStatusMessage(null);
  };

  // Loading state while Firebase restores persisted session
  if (!isAuthReady) {
    return (
      <div className="max-w-md mx-auto px-3 py-12">
        <div className="bg-white rounded-xl p-8 border border-slate-200 shadow-lg text-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#2874f0] flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-base font-black text-slate-900">Verifying Admin Session...</h2>
          <p className="text-xs text-slate-500">Checking secure Firebase Authentication session</p>
        </div>
      </div>
    );
  }

  // Case: Signed in with Admin Gmail via Email+Password, but emailVerified === false
  if (firebaseUser && isUnverifiedAdminEmailUser(firebaseUser)) {
    const handleSendVerification = async () => {
      if (verifyEmailCooldown > 0) return;
      clearMessages();
      setIsSubmitting(true);
      try {
        await sendAdminEmailVerification(firebaseUser);
        setVerifyEmailCooldown(60);
        setStatusMessage(`Verification link sent to ${firebaseUser.email}. Open your Gmail inbox and click the link.`);
        addToast('Verification email sent!', 'success');
      } catch (err) {
        setErrorMessage(mapFirebaseAuthError(err));
      } finally {
        setIsSubmitting(false);
      }
    };

    const handleRefreshVerification = async () => {
      clearMessages();
      setIsSubmitting(true);
      try {
        await firebaseUser.reload();
        if (auth.currentUser && isAuthorizedAdminUser(auth.currentUser)) {
          addToast('Email verified! Welcome to Klassy Print Admin Dashboard.', 'success');
          window.location.reload();
        } else {
          setErrorMessage('Email is not verified yet. Please click the verification link in your Gmail inbox first.');
        }
      } catch (err) {
        setErrorMessage(mapFirebaseAuthError(err));
      } finally {
        setIsSubmitting(false);
      }
    };

    return (
      <div className="max-w-md mx-auto px-3 py-8 sm:py-12">
        <div className="bg-white rounded-xl p-6 sm:p-7 border border-slate-200 shadow-lg relative overflow-hidden space-y-4">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0f172a] via-[#2874f0] to-sky-400" />
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-black text-slate-900">Admin Email Verification Required</h2>
            <p className="text-xs text-slate-600">
              Signed in as <strong>{firebaseUser.email}</strong>. For database security, please verify your Gmail address before accessing the Admin Dashboard.
            </p>
          </div>

          {errorMessage && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}
          {statusMessage && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleSendVerification}
              disabled={isSubmitting || verifyEmailCooldown > 0}
              className="w-full py-2.5 bg-[#2874f0] hover:bg-sky-600 disabled:opacity-50 text-white font-bold rounded-lg text-xs"
            >
              {verifyEmailCooldown > 0
                ? `Resend Verification Email (${verifyEmailCooldown}s)`
                : 'Send Verification Email'}
            </button>

            <button
              type="button"
              onClick={handleRefreshVerification}
              disabled={isSubmitting}
              className="w-full py-2.5 bg-[#0f172a] hover:bg-[#172554] text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>I Have Verified — Enter Dashboard</span>
            </button>

            <button
              type="button"
              onClick={() => void signInAdminWithGoogle()}
              className="w-full py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold rounded-lg text-xs"
            >
              Or Verify Instantly via Google Sign-In
            </button>

            <button
              type="button"
              onClick={() => void signOutFirebase()}
              className="w-full py-2 text-rose-600 hover:bg-rose-50 font-bold rounded-lg text-xs flex items-center justify-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case: Non-admin signed in to Firebase Auth (unauthorized user)
  const unauthorizedSignedIn =
    firebaseUser !== null &&
    !isAuthorizedAdminUser(firebaseUser) &&
    !isUnverifiedAdminEmailUser(firebaseUser);

  // Handlers: Gmail + Password Login
  const handleEmailPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const rl = checkRateLimit(RL_LOGIN_KEY, 5, 5 * 60 * 1000);
    if (!rl.allowed) {
      setErrorMessage(`Too many failed login attempts. Please try again in ${rl.waitSeconds} seconds.`);
      return;
    }

    if (!isAuthorizedAdminEmail(emailInput)) {
      recordRateLimitAttempt(RL_LOGIN_KEY, 5, 5 * 60 * 1000, 60 * 1000);
      setErrorMessage('Access Denied: Only the authorized Klassy Print Admin Gmail is allowed.');
      return;
    }

    setIsSubmitting(true);
    try {
      const signedIn = await signInAdminWithEmailPassword(emailInput, passwordInput);
      clearRateLimit(RL_LOGIN_KEY);
      if (isAuthorizedAdminUser(signedIn)) {
        addToast('Admin Login Successful! Welcome to Klassy Print.', 'success');
      }
    } catch (err) {
      const attempt = recordRateLimitAttempt(RL_LOGIN_KEY, 5, 5 * 60 * 1000, 60 * 1000);
      const baseMsg = mapFirebaseAuthError(err);
      setErrorMessage(
        attempt.blocked
          ? `${baseMsg} Login temporarily locked for ${attempt.waitSeconds}s.`
          : baseMsg
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    clearMessages();
    setIsSubmitting(true);
    try {
      await signInAdminWithGoogle();
      clearRateLimit(RL_LOGIN_KEY);
      addToast('Admin Google Sign-In Successful!', 'success');
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handlers: Mobile + OTP Login
  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const rl = checkRateLimit(RL_OTP_KEY, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      setErrorMessage(`OTP rate limit reached. Please wait ${rl.waitSeconds} seconds before requesting another OTP.`);
      return;
    }
    if (otpResendTimer > 0) {
      setErrorMessage(`Please wait ${otpResendTimer}s before requesting another OTP.`);
      return;
    }

    if (!isAuthorizedAdminPhone(phoneInput)) {
      setErrorMessage('Access Denied: Only the authorized Store Admin mobile number can sign in to Admin Panel.');
      return;
    }

    setIsSubmitting(true);
    try {
      resetRecaptcha();
      const verifier = createAdminRecaptchaVerifier('admin-recaptcha-container');
      recaptchaRef.current = verifier;
      const result = await sendAdminPhoneOtp(phoneInput, verifier);
      recordRateLimitAttempt(RL_OTP_KEY, 5, 15 * 60 * 1000, 60 * 1000);
      setConfirmationResult(result);
      setOtpStep('verify-otp');
      setOtpCode('');
      setOtpResendTimer(60);
      clearRateLimit(RL_OTP_VERIFY_KEY);
      setStatusMessage(`6-digit verification OTP sent via SMS to +91 ${ADMIN_PHONE_DIGITS}.`);
      addToast('Admin OTP sent to your registered mobile number!', 'success');
    } catch (err) {
      resetRecaptcha();
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const verifyRl = checkRateLimit(RL_OTP_VERIFY_KEY, 5, 10 * 60 * 1000);
    if (!verifyRl.allowed) {
      setErrorMessage(`Too many incorrect OTP attempts. Request a new OTP after ${verifyRl.waitSeconds}s.`);
      return;
    }

    if (!confirmationResult) {
      setErrorMessage('OTP session expired. Please request a new OTP.');
      setOtpStep('enter-phone');
      return;
    }

    if (otpCode.trim().length !== 6) {
      setErrorMessage('Please enter the complete 6-digit SMS OTP.');
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmationResult.confirm(otpCode.trim());
      clearRateLimit(RL_OTP_VERIFY_KEY);
      addToast('OTP Verified! Welcome to Klassy Print Admin Dashboard.', 'success');
    } catch (err) {
      recordRateLimitAttempt(RL_OTP_VERIFY_KEY, 5, 10 * 60 * 1000, 60 * 1000);
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handlers: Forgot Password -> Gmail Reset Email
  const handleSendPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const rl = checkRateLimit(RL_RESET_KEY, 3, 15 * 60 * 1000);
    if (!rl.allowed) {
      setErrorMessage(`Too many reset requests. Please wait ${rl.waitSeconds} seconds before trying again.`);
      return;
    }

    if (!isAuthorizedAdminEmail(resetEmailInput)) {
      setErrorMessage('Only the registered Store Admin Gmail ID can request a password reset.');
      return;
    }

    setIsSubmitting(true);
    try {
      await sendAdminPasswordResetEmail(resetEmailInput);
      recordRateLimitAttempt(RL_RESET_KEY, 3, 15 * 60 * 1000, 60 * 1000);
      setResetEmailSent(true);
      setResetCooldown(60);
      setStatusMessage(`Secure password reset link sent to ${resetEmailInput.trim().toLowerCase()}.`);
      addToast('Password reset email sent!', 'success');
    } catch (err) {
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handlers: Forgot Password -> Mobile OTP Recovery
  const handleSendRecoveryOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const rl = checkRateLimit(RL_OTP_KEY, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      setErrorMessage(`OTP rate limit reached. Please wait ${rl.waitSeconds} seconds.`);
      return;
    }

    if (!isAuthorizedAdminPhone(recoveryPhoneInput)) {
      setErrorMessage('Access Denied: Enter the registered Store Admin mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      resetRecaptcha();
      const verifier = createAdminRecaptchaVerifier('admin-recaptcha-container');
      recaptchaRef.current = verifier;
      const result = await sendAdminPhoneOtp(recoveryPhoneInput, verifier);
      recordRateLimitAttempt(RL_OTP_KEY, 5, 15 * 60 * 1000, 60 * 1000);
      setRecoveryConfirmation(result);
      setRecoveryStep('verify-otp');
      setRecoveryOtpCode('');
      setRecoveryResendTimer(60);
      clearRateLimit(RL_OTP_VERIFY_KEY);
      setStatusMessage(`6-digit recovery OTP sent to +91 ${ADMIN_PHONE_DIGITS}.`);
      addToast('Recovery OTP sent!', 'success');
    } catch (err) {
      resetRecaptcha();
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyRecoveryOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    const verifyRl = checkRateLimit(RL_OTP_VERIFY_KEY, 5, 10 * 60 * 1000);
    if (!verifyRl.allowed) {
      setErrorMessage(`Too many wrong OTP attempts. Wait ${verifyRl.waitSeconds}s and request a fresh OTP.`);
      return;
    }

    if (!recoveryConfirmation || recoveryOtpCode.trim().length !== 6) {
      setErrorMessage('Please enter the 6-digit SMS verification code.');
      return;
    }

    setIsSubmitting(true);
    setIsCompletingAdminRecovery(true);
    try {
      await recoveryConfirmation.confirm(recoveryOtpCode.trim());
      clearRateLimit(RL_OTP_VERIFY_KEY);
      setRecoveryConflictHint(false);
      setRecoveryStep('set-password');
      setStatusMessage('Mobile OTP verified! Now you can securely set your new Admin password.');
    } catch (err) {
      setIsCompletingAdminRecovery(false);
      recordRateLimitAttempt(RL_OTP_VERIFY_KEY, 5, 10 * 60 * 1000, 60 * 1000);
      setErrorMessage(mapFirebaseAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRecoveryChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!auth.currentUser || !isAuthorizedAdminPhone(auth.currentUser.phoneNumber)) {
      setErrorMessage('Phone OTP verification session is required before updating password.');
      setRecoveryStep('enter-phone');
      return;
    }

    const strength = validatePasswordStrength(recoveryNewPassword);
    if (!strength.valid) {
      setErrorMessage(strength.message || 'Please choose a stronger password.');
      return;
    }

    if (recoveryNewPassword !== recoveryConfirmPassword) {
      setErrorMessage('New Password and Confirm New Password do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await setOrUpdatePasswordAfterPhoneVerification(auth.currentUser, recoveryNewPassword);
      setRecoveryStep('success');
      setRecoveryNewPassword('');
      setRecoveryConfirmPassword('');
      addToast('Password Change Successful!', 'success');
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/email-already-in-use' || code === 'auth/credential-already-in-use') {
        setRecoveryConflictHint(true);
        setErrorMessage(
          `Your Gmail (${ADMIN_EMAIL}) is currently a separate sign-in account not yet linked to this mobile number. Use "Send Reset Email" to change your Gmail password, or enter the Admin Dashboard directly (you are already verified via Admin Mobile OTP).`
        );
      } else {
        setErrorMessage(mapFirebaseAuthError(err));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-3 py-6 sm:py-10">
      <div id="admin-recaptcha-container" />

      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Klassy Print Navy & Sky Blue Header */}
        <div className="bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#1e3a8a] text-white px-6 py-5 relative">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={storeSettings.businessLogo || STORE_INFO.logo}
                alt={storeSettings.businessName || STORE_INFO.name}
                className="w-11 h-11 rounded-xl bg-white object-contain p-1 shadow-md shrink-0"
              />
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300 block">
                  Klassy Print Security
                </span>
                <h1 className="text-lg sm:text-xl font-black tracking-tight">
                  {viewMode === 'login' ? 'Store Admin Login' : 'Admin Account Recovery'}
                </h1>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('home')}
              className="text-[11px] font-bold text-sky-200 hover:text-white underline shrink-0"
            >
              Back to Store
            </button>
          </div>
          <p className="text-[11px] text-slate-300 mt-2.5">
            Authorized Store Admin access only. Regular customers cannot access Admin Dashboard controls.
          </p>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {unauthorizedSignedIn && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Unauthorized Account Detected</p>
                  <p className="text-[11px] mt-0.5">
                    Signed-in account ({firebaseUser?.email || firebaseUser?.phoneNumber}) is not authorized as Store Admin.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void signOutFirebase()}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded text-[11px]"
              >
                Sign Out Unauthorized Account
              </button>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {statusMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* VIEW 1: ADMIN LOGIN */}
          {viewMode === 'login' && (
            <div className="space-y-4">
              {/* Login Method Switcher */}
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('email');
                    clearMessages();
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    loginMethod === 'email'
                      ? 'bg-[#2874f0] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Gmail & Password</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLoginMethod('phone');
                    clearMessages();
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    loginMethod === 'phone'
                      ? 'bg-[#2874f0] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Mobile & OTP</span>
                </button>
              </div>

              {/* OPTION A: GMAIL & PASSWORD */}
              {loginMethod === 'email' && (
                <div className="space-y-4">
                  <form onSubmit={handleEmailPasswordLogin} className="space-y-3.5 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">
                        Authorized Admin Gmail ID *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="email"
                          required
                          autoComplete="email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="Enter Admin Gmail ID"
                          className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/15 outline-hidden font-medium text-slate-900"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700">Password *</label>
                        <button
                          type="button"
                          onClick={() => {
                            clearMessages();
                            setResetEmailSent(false);
                            setRecoveryStep('enter-phone');
                            setViewMode('forgot-password');
                          }}
                          className="text-[11px] font-bold text-[#2874f0] hover:underline"
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder="Enter Admin Password"
                          className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/15 outline-hidden font-medium text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-2.5 top-2 p-1 text-slate-500 hover:text-slate-800"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 text-white font-bold rounded-lg text-sm shadow-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-sky-400" />
                      <span>{isSubmitting ? 'Signing In...' : 'Login to Admin Panel'}</span>
                    </button>
                  </form>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="shrink mx-3 text-[10px] font-bold uppercase text-slate-400">
                      Or Authorized Google Sign-In
                    </span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleGoogleLogin()}
                    disabled={isSubmitting}
                    className="w-full py-2.5 px-4 bg-white hover:bg-sky-50/50 border border-slate-300 hover:border-[#2874f0] text-slate-800 font-bold rounded-lg text-xs flex items-center justify-center gap-2 transition-all"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                    <span>Continue with Admin Google Account</span>
                  </button>
                </div>
              )}

              {/* OPTION B: MOBILE NUMBER & OTP */}
              {loginMethod === 'phone' && (
                <div className="space-y-4">
                  {otpStep === 'enter-phone' ? (
                    <form onSubmit={handleSendLoginOtp} className="space-y-3.5 text-xs">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          Authorized Admin Mobile Number *
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-xs font-black text-slate-500 select-none">
                            +91
                          </span>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            value={phoneInput}
                            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, ''))}
                            placeholder="10-digit Admin mobile"
                            className="w-full pl-11 pr-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] focus:ring-2 focus:ring-[#2874f0]/15 outline-hidden font-bold text-slate-900 tracking-wide"
                          />
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1">
                          Firebase SMS OTP is sent only to the authorized Store Admin number.
                        </p>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting || phoneInput.length !== 10}
                        className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 disabled:opacity-50 text-white font-bold rounded-lg text-sm shadow-sm flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>{isSubmitting ? 'Sending OTP...' : 'Send 6-Digit SMS OTP'}</span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyLoginOtp} className="space-y-3.5 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep('enter-phone');
                          clearMessages();
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-slate-900"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Change Number</span>
                      </button>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          Enter 6-Digit Verification OTP *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={6}
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="000000"
                          className="w-full px-3 py-2.5 text-center text-lg font-black tracking-[0.35em] rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden text-slate-900"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting || otpCode.length !== 6}
                        className="w-full py-3 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2"
                      >
                        <KeyRound className="w-4 h-4 text-sky-400" />
                        <span>{isSubmitting ? 'Verifying...' : 'Verify OTP & Open Admin Panel'}</span>
                      </button>

                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {otpResendTimer > 0 ? `Resend in ${otpResendTimer}s` : 'Did not get OTP?'}
                        </span>
                        <button
                          type="button"
                          disabled={otpResendTimer > 0 || isSubmitting}
                          onClick={(e) => void handleSendLoginOtp(e)}
                          className="font-bold text-[#2874f0] disabled:text-slate-400 underline"
                        >
                          Resend OTP
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        setRecoveryMethod('phone');
                        setRecoveryStep('enter-phone');
                        setViewMode('forgot-password');
                      }}
                      className="text-[11px] font-bold text-[#2874f0] hover:underline"
                    >
                      Forgot Admin Password? Recover via Gmail or OTP
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: FORGOT PASSWORD & MOBILE RECOVERY */}
          {viewMode === 'forgot-password' && (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  clearMessages();
                  setViewMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Admin Login</span>
              </button>

              {/* Recovery Method Selector */}
              <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryMethod('email');
                    clearMessages();
                  }}
                  className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    recoveryMethod === 'email'
                      ? 'bg-[#2874f0] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reset via Gmail</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRecoveryMethod('phone');
                    clearMessages();
                  }}
                  className={`py-2 px-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                    recoveryMethod === 'phone'
                      ? 'bg-[#2874f0] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Mobile OTP Recovery</span>
                </button>
              </div>

              {/* RECOVERY A: FIREBASE PASSWORD RESET EMAIL */}
              {recoveryMethod === 'email' && (
                <form onSubmit={handleSendPasswordReset} className="space-y-3.5 text-xs">
                  <p className="text-slate-600">
                    Enter your registered Admin Gmail ID. Firebase Authentication will send a secure password reset link to your inbox.
                  </p>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Registered Admin Gmail ID *
                    </label>
                    <input
                      type="email"
                      required
                      value={resetEmailInput}
                      onChange={(e) => setResetEmailInput(e.target.value)}
                      placeholder="Enter registered Admin Gmail ID"
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-medium text-slate-900"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting || resetCooldown > 0}
                    className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 disabled:opacity-50 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    <span>
                      {resetCooldown > 0
                        ? `Wait ${resetCooldown}s to Resend`
                        : resetEmailSent
                        ? 'Resend Reset Password Link'
                        : 'Send Password Reset Email'}
                    </span>
                  </button>

                  {resetEmailSent && (
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        setLoginMethod('email');
                        setViewMode('login');
                      }}
                      className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg text-xs"
                    >
                      Done Resetting? Return to Login
                    </button>
                  )}
                </form>
              )}

              {/* RECOVERY B: MOBILE OTP VERIFICATION -> PASSWORD CHANGE */}
              {recoveryMethod === 'phone' && (
                <div className="space-y-3.5 text-xs">
                  {recoveryStep === 'enter-phone' && (
                    <form onSubmit={handleSendRecoveryOtp} className="space-y-3.5">
                      <p className="text-slate-600">
                        Verify your registered Admin mobile number via 6-digit SMS OTP before setting a new password.
                      </p>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          Registered Admin Mobile Number *
                        </label>
                        <div className="relative flex items-center">
                          <span className="absolute left-3 text-xs font-black text-slate-500">+91</span>
                          <input
                            type="tel"
                            required
                            maxLength={10}
                            value={recoveryPhoneInput}
                            onChange={(e) => setRecoveryPhoneInput(e.target.value.replace(/\D/g, ''))}
                            placeholder="10-digit Admin mobile"
                            className="w-full pl-11 pr-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-bold text-slate-900"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting || recoveryPhoneInput.length !== 10}
                        className="w-full py-3 bg-[#2874f0] hover:bg-sky-600 disabled:opacity-50 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>{isSubmitting ? 'Sending OTP...' : 'Send Verification OTP'}</span>
                      </button>
                    </form>
                  )}

                  {recoveryStep === 'verify-otp' && (
                    <form onSubmit={handleVerifyRecoveryOtp} className="space-y-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          setRecoveryStep('enter-phone');
                          clearMessages();
                        }}
                        className="inline-flex items-center gap-1 font-bold text-slate-600 hover:text-slate-900"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Change Mobile</span>
                      </button>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">
                          Enter 6-Digit SMS OTP *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={6}
                          value={recoveryOtpCode}
                          onChange={(e) => setRecoveryOtpCode(e.target.value.replace(/\D/g, ''))}
                          placeholder="000000"
                          className="w-full px-3 py-2.5 text-center text-lg font-black tracking-[0.35em] rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden text-slate-900"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting || recoveryOtpCode.length !== 6}
                        className="w-full py-3 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 text-white font-bold rounded-lg text-sm flex items-center justify-center gap-2"
                      >
                        <KeyRound className="w-4 h-4 text-sky-400" />
                        <span>{isSubmitting ? 'Verifying...' : 'Verify OTP & Continue'}</span>
                      </button>

                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>
                          {recoveryResendTimer > 0
                            ? `Resend in ${recoveryResendTimer}s`
                            : 'Need a new OTP?'}
                        </span>
                        <button
                          type="button"
                          disabled={recoveryResendTimer > 0 || isSubmitting}
                          onClick={(e) => void handleSendRecoveryOtp(e)}
                          className="font-bold text-[#2874f0] disabled:text-slate-400 underline"
                        >
                          Resend OTP
                        </button>
                      </div>
                    </form>
                  )}

                  {recoveryStep === 'set-password' && (
                    <form onSubmit={handleRecoveryChangePassword} className="space-y-3.5">
                      <div>
                        <label className="font-bold text-slate-700 block mb-1">New Password *</label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type={showRecoveryPass ? 'text' : 'password'}
                            required
                            value={recoveryNewPassword}
                            onChange={(e) => setRecoveryNewPassword(e.target.value)}
                            placeholder="Minimum 8 chars (A-Z, a-z, 0-9)"
                            className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-medium text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRecoveryPass((p) => !p)}
                            className="absolute right-2.5 top-2 p-1 text-slate-500"
                          >
                            {showRecoveryPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1">Confirm New Password *</label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type={showRecoveryConfirmPass ? 'text' : 'password'}
                            required
                            value={recoveryConfirmPassword}
                            onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-medium text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => setShowRecoveryConfirmPass((p) => !p)}
                            className="absolute right-2.5 top-2 p-1 text-slate-500"
                          >
                            {showRecoveryConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 text-white font-bold rounded-lg text-sm"
                      >
                        {isSubmitting ? 'Updating Password...' : 'Save New Password'}
                      </button>

                      {recoveryConflictHint && (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => {
                              clearMessages();
                              setResetEmailInput(ADMIN_EMAIL);
                              setRecoveryMethod('email');
                            }}
                            className="w-full py-2.5 bg-sky-50 hover:bg-sky-100 text-[#2874f0] border border-sky-200 font-bold rounded-lg text-xs"
                          >
                            Send Password Reset Email to Registered Gmail Instead
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCompletingAdminRecovery(false);
                            }}
                            className="w-full py-2.5 bg-[#0f172a] hover:bg-[#172554] text-white font-bold rounded-lg text-xs"
                          >
                            Enter Admin Dashboard (Phone OTP Verified)
                          </button>
                        </div>
                      )}
                    </form>
                  )}

                  {recoveryStep === 'success' && (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-3">
                      <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                      <h3 className="font-black text-sm text-emerald-900">
                        Password Change Successful!
                      </h3>
                      <p className="text-[11px] text-emerald-700">
                        Your Admin password has been updated securely in Firebase Authentication.
                      </p>
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={() => {
                            clearMessages();
                            setIsCompletingAdminRecovery(false);
                          }}
                          className="w-full py-2.5 bg-[#0f172a] hover:bg-[#172554] text-white font-bold rounded-lg text-xs inline-flex items-center justify-center gap-1.5"
                        >
                          <span>Open Admin Dashboard</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            clearMessages();
                            await signOutFirebase();
                            setIsCompletingAdminRecovery(false);
                            setViewMode('login');
                            setLoginMethod('email');
                          }}
                          className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-bold rounded-lg text-xs"
                        >
                          Sign Out & Login with New Password
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
