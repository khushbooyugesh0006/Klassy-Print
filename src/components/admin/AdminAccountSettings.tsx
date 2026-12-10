import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  Mail,
  Phone,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Send,
  UserCheck
} from 'lucide-react';
import { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  ADMIN_PHONE_DIGITS,
  createAdminRecaptchaVerifier,
  linkAdminPhoneNumber,
  mapFirebaseAuthError,
  reauthenticateAndUpdateAdminPassword,
  reauthenticateWithGoogleAndSetPassword,
  sendAdminPasswordResetEmail,
  setOrUpdatePasswordAfterPhoneVerification,
  validatePasswordStrength
} from '../../firebase';
import { useApp } from '../../context/AppContext';
import { STORE_INFO } from '../../data/mockData';
import { checkRateLimit, recordRateLimitAttempt } from '../../utils/rateLimiter';

const RL_SETTINGS_RESET_KEY = 'klassy_rl_settings_reset';
const RL_SETTINGS_LINK_OTP_KEY = 'klassy_rl_settings_link_otp';

export const AdminAccountSettings: React.FC = () => {
  const { firebaseUser, disconnectAdminCloudSync, addToast } = useApp();

  const hasPasswordProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'password')
  );
  const hasGoogleProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'google.com')
  );
  const hasPhoneProvider = Boolean(
    firebaseUser?.providerData.some((p) => p.providerId === 'phone') || firebaseUser?.phoneNumber
  );

  // Change Password Form State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showCurrentPass, setShowCurrentPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);

  // Link Phone State
  const [linkPhoneStep, setLinkPhoneStep] = useState<'idle' | 'verify-otp'>('idle');
  const [linkOtpCode, setLinkOtpCode] = useState('');
  const [linkConfirmation, setLinkConfirmation] = useState<ConfirmationResult | null>(null);
  const [isLinkingPhone, setIsLinkingPhone] = useState(false);
  const [linkPhoneError, setLinkPhoneError] = useState<string | null>(null);
  const [linkPhoneSuccess, setLinkPhoneSuccess] = useState<string | null>(null);
  const [resetCooldown, setResetCooldown] = useState(0);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);

  const resetRecaptcha = () => {
    if (recaptchaRef.current) {
      try {
        recaptchaRef.current.clear();
      } catch {
        // ignore clear failure
      }
      recaptchaRef.current = null;
    }
    const container = document.getElementById('admin-settings-recaptcha');
    if (container) container.innerHTML = '';
  };

  useEffect(() => {
    return () => {
      resetRecaptcha();
    };
  }, []);

  useEffect(() => {
    if (resetCooldown <= 0) return;
    const timer = setInterval(() => {
      setResetCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [resetCooldown]);

  if (!firebaseUser) return null;

  const strengthCheck = validatePasswordStrength(newPassword);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (hasPasswordProvider && !currentPassword) {
      setPasswordError('Please enter your Current Password for security re-authentication.');
      return;
    }

    if (!strengthCheck.valid) {
      setPasswordError(strengthCheck.message || 'Please enter a stronger password.');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordError('New Password and Confirm New Password do not match.');
      return;
    }

    if (hasPasswordProvider && currentPassword === newPassword) {
      setPasswordError('New Password must be different from your Current Password.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      if (hasPasswordProvider) {
        await reauthenticateAndUpdateAdminPassword(firebaseUser, currentPassword, newPassword);
      } else if (hasGoogleProvider) {
        await reauthenticateWithGoogleAndSetPassword(firebaseUser, newPassword);
      } else {
        await setOrUpdatePasswordAfterPhoneVerification(firebaseUser, newPassword);
      }

      await firebaseUser.reload();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setPasswordSuccess('Password Change Successful! Your Admin credentials are updated.');
      addToast('Password Change Successful!', 'success');
    } catch (err) {
      setPasswordError(mapFirebaseAuthError(err));
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSendLinkPhoneOtp = async () => {
    setLinkPhoneError(null);
    setLinkPhoneSuccess(null);

    const rl = checkRateLimit(RL_SETTINGS_LINK_OTP_KEY, 5, 15 * 60 * 1000);
    if (!rl.allowed) {
      setLinkPhoneError(`Rate limit reached. Try again in ${rl.waitSeconds} seconds.`);
      return;
    }

    setIsLinkingPhone(true);
    try {
      resetRecaptcha();
      const verifier = createAdminRecaptchaVerifier('admin-settings-recaptcha');
      recaptchaRef.current = verifier;
      const result = await linkAdminPhoneNumber(firebaseUser, ADMIN_PHONE_DIGITS, verifier);
      recordRateLimitAttempt(RL_SETTINGS_LINK_OTP_KEY, 5, 15 * 60 * 1000, 60 * 1000);
      setLinkConfirmation(result);
      setLinkPhoneStep('verify-otp');
      setLinkOtpCode('');
      addToast(`6-digit OTP sent to +91 ${ADMIN_PHONE_DIGITS}`, 'success');
    } catch (err) {
      resetRecaptcha();
      setLinkPhoneError(mapFirebaseAuthError(err));
    } finally {
      setIsLinkingPhone(false);
    }
  };

  const handleConfirmLinkPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinkPhoneError(null);
    if (!linkConfirmation || linkOtpCode.trim().length !== 6) {
      setLinkPhoneError('Please enter the 6-digit SMS verification OTP.');
      return;
    }

    setIsLinkingPhone(true);
    try {
      await linkConfirmation.confirm(linkOtpCode.trim());
      await firebaseUser.reload();
      setLinkPhoneStep('idle');
      setLinkOtpCode('');
      setLinkPhoneSuccess('Admin Mobile (+91 9905542661) linked successfully for OTP Login & Recovery!');
      addToast('Admin mobile linked successfully!', 'success');
    } catch (err) {
      setLinkPhoneError(mapFirebaseAuthError(err));
    } finally {
      setIsLinkingPhone(false);
    }
  };

  const handleQuickResetEmail = async () => {
    setPasswordError(null);
    const rl = checkRateLimit(RL_SETTINGS_RESET_KEY, 3, 15 * 60 * 1000);
    if (!rl.allowed) {
      setPasswordError(`Please wait ${rl.waitSeconds}s before requesting another reset email.`);
      return;
    }
    try {
      await sendAdminPasswordResetEmail(ADMIN_EMAIL);
      recordRateLimitAttempt(RL_SETTINGS_RESET_KEY, 3, 15 * 60 * 1000, 60 * 1000);
      setResetCooldown(60);
      setPasswordSuccess(`Firebase Password Reset Email sent to ${ADMIN_EMAIL}.`);
      addToast('Password reset email sent!', 'success');
    } catch (err) {
      setPasswordError(mapFirebaseAuthError(err));
    }
  };

  return (
    <div className="space-y-4">
      <div id="admin-settings-recaptcha" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: Admin Profile & Security Overview */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-12 h-12 rounded-xl bg-[#0f172a] text-white flex items-center justify-center font-black text-lg shrink-0">
              <UserCheck className="w-6 h-6 text-sky-400" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2874f0] block">
                Store Administrator
              </span>
              <h3 className="font-black text-base text-slate-900 truncate">{STORE_INFO.owner}</h3>
              <p className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Firebase Verified Admin
              </p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Registered Admin Gmail
              </span>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <span className="font-bold text-slate-900 truncate">
                  {firebaseUser.email || ADMIN_EMAIL}
                </span>
                {firebaseUser.emailVerified && (
                  <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold shrink-0">
                    Verified
                  </span>
                )}
              </div>
            </div>

            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                Registered Admin Mobile
              </span>
              <div className="flex items-center justify-between gap-2 mt-0.5">
                <span className="font-bold text-slate-900">
                  {firebaseUser.phoneNumber || `+91 ${ADMIN_PHONE_DIGITS}`}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                    hasPhoneProvider
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {hasPhoneProvider ? 'Linked' : 'Not Linked'}
                </span>
              </div>
            </div>

            <div className="p-2.5 bg-sky-50/70 rounded-lg border border-sky-200">
              <span className="text-[10px] font-bold uppercase text-[#2874f0] block mb-1">
                Active Sign-In Methods
              </span>
              <div className="flex flex-wrap gap-1.5">
                {hasGoogleProvider && (
                  <span className="px-2 py-0.5 bg-white border border-sky-200 rounded text-[10px] font-bold text-slate-800">
                    Google
                  </span>
                )}
                {hasPasswordProvider && (
                  <span className="px-2 py-0.5 bg-white border border-sky-200 rounded text-[10px] font-bold text-slate-800">
                    Email & Password
                  </span>
                )}
                {hasPhoneProvider && (
                  <span className="px-2 py-0.5 bg-white border border-sky-200 rounded text-[10px] font-bold text-slate-800">
                    Mobile OTP
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void disconnectAdminCloudSync()}
            className="w-full py-2.5 px-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout Admin Session</span>
          </button>
        </div>

        {/* Right: Change Password & Phone Linking */}
        <div className="lg:col-span-2 space-y-4">
          {/* CHANGE PASSWORD CARD */}
          <div className="bg-white rounded-xl p-5 sm:p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">Change Password</h3>
                  <p className="text-[11px] text-slate-500">
                    Protected by Firebase Re-authentication. Passwords are never stored in Firestore.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={resetCooldown > 0}
                onClick={() => void handleQuickResetEmail()}
                className="text-[11px] font-bold text-[#2874f0] hover:underline disabled:text-slate-400 text-left sm:text-right"
              >
                {resetCooldown > 0
                  ? `Reset email sent (${resetCooldown}s)`
                  : 'Send Password Reset Email'}
              </button>
            </div>

            {passwordError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-start gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {!hasPasswordProvider && (
              <div className="p-3 bg-sky-50 border border-sky-200 text-slate-800 text-xs rounded-lg">
                Your Admin account is currently signed in via {hasGoogleProvider ? 'Google' : 'Mobile OTP'} without a Gmail password set yet. Enter a new password below to enable <strong>Gmail & Password</strong> login too.
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-3.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Current Password {hasPasswordProvider ? '*' : '(Optional — Google/OTP Re-auth will run)'}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type={showCurrentPass ? 'text' : 'password'}
                    required={hasPasswordProvider}
                    disabled={!hasPasswordProvider}
                    autoComplete="current-password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder={
                      hasPasswordProvider
                        ? 'Enter your current password'
                        : 'Not required — verified via active Google/OTP session'
                    }
                    className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 disabled:bg-slate-50 disabled:text-slate-400 focus:border-[#2874f0] outline-hidden font-medium text-slate-900"
                  />
                  <button
                    type="button"
                    disabled={!hasPasswordProvider}
                    onClick={() => setShowCurrentPass((prev) => !prev)}
                    className="absolute right-2.5 top-2 p-1 text-slate-500 hover:text-slate-800 disabled:opacity-40"
                    aria-label={showCurrentPass ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrentPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">New Password *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showNewPass ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars (A-Z, a-z, 0-9)"
                      className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-medium text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPass((prev) => !prev)}
                      className="absolute right-2.5 top-2 p-1 text-slate-500 hover:text-slate-800"
                      aria-label={showNewPass ? 'Hide new password' : 'Show new password'}
                    >
                      {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showConfirmPass ? 'text' : 'password'}
                      required
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-medium text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPass((prev) => !prev)}
                      className="absolute right-2.5 top-2 p-1 text-slate-500 hover:text-slate-800"
                      aria-label={showConfirmPass ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {newPassword.length > 0 && (
                <div className="flex flex-wrap gap-2 text-[10px] font-bold">
                  <span className={newPassword.length >= 8 ? 'text-emerald-700' : 'text-slate-400'}>
                    ✓ 8+ Characters
                  </span>
                  <span className={/[A-Z]/.test(newPassword) ? 'text-emerald-700' : 'text-slate-400'}>
                    ✓ Uppercase (A-Z)
                  </span>
                  <span className={/[a-z]/.test(newPassword) ? 'text-emerald-700' : 'text-slate-400'}>
                    ✓ Lowercase (a-z)
                  </span>
                  <span
                    className={
                      /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(newPassword)
                        ? 'text-emerald-700'
                        : 'text-slate-400'
                    }
                  >
                    ✓ Number / Symbol
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="px-5 py-2.5 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 text-white font-bold rounded-lg text-xs shadow-xs inline-flex items-center gap-2 transition-colors"
              >
                <KeyRound className="w-4 h-4 text-sky-400" />
                <span>{isUpdatingPassword ? 'Updating Password...' : 'Update Password'}</span>
              </button>
            </form>
          </div>

          {/* LINK MOBILE NUMBER FOR UNIFIED OTP LOGIN & RECOVERY */}
          {!hasPhoneProvider && (
            <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-xs space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-sky-50 text-[#2874f0] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900">
                    Link Admin Mobile (+91 {ADMIN_PHONE_DIGITS})
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Link your store mobile number to this Gmail account so Mobile OTP Login and Mobile Password Recovery work on the same Admin profile.
                  </p>
                </div>
              </div>

              {linkPhoneError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{linkPhoneError}</span>
                </div>
              )}

              {linkPhoneSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-start gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{linkPhoneSuccess}</span>
                </div>
              )}

              {linkPhoneStep === 'idle' ? (
                <button
                  type="button"
                  disabled={isLinkingPhone}
                  onClick={() => void handleSendLinkPhoneOtp()}
                  className="px-4 py-2 bg-[#2874f0] hover:bg-sky-600 disabled:opacity-50 text-white font-bold rounded-lg inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isLinkingPhone ? 'Sending OTP...' : `Send Linking OTP to +91 ${ADMIN_PHONE_DIGITS}`}</span>
                </button>
              ) : (
                <form onSubmit={handleConfirmLinkPhoneOtp} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={linkOtpCode}
                    onChange={(e) => setLinkOtpCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="px-3 py-2 rounded-lg border border-slate-300 focus:border-[#2874f0] outline-hidden font-bold tracking-widest w-40"
                  />
                  <button
                    type="submit"
                    disabled={isLinkingPhone || linkOtpCode.length !== 6}
                    className="px-4 py-2 bg-[#0f172a] hover:bg-[#172554] disabled:opacity-50 text-white font-bold rounded-lg"
                  >
                    {isLinkingPhone ? 'Linking...' : 'Verify & Link Mobile'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setLinkPhoneStep('idle')}
                    className="px-3 py-2 bg-slate-100 text-slate-700 font-bold rounded-lg"
                  >
                    Cancel
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Security Notice */}
          <div className="bg-slate-900 text-slate-200 rounded-xl p-4 text-[11px] flex items-start gap-2.5">
            <Mail className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block">Role & Session Security Active</strong>
              Your session persists securely across refreshes via Firebase Authentication and automatically locks out unauthorized customer accounts at both the app and Firestore database levels.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
