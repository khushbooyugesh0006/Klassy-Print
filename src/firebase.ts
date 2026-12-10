import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  GoogleAuthProvider,
  EmailAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
  linkWithCredential,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  updatePassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  RecaptchaVerifier,
  signOut,
  ConfirmationResult,
  User
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  getDocFromServer,
  Firestore
} from 'firebase/firestore';
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from 'firebase/storage';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let appCheckActive = false;
// Optional App Check: activate safely only when recaptchaSiteKey is configured
if (typeof window !== 'undefined' && firebaseConfig.recaptchaSiteKey) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(firebaseConfig.recaptchaSiteKey),
      isTokenAutoRefreshEnabled: true
    });
    appCheckActive = true;
  } catch (err) {
    console.warn('[Firebase AppCheck] Initialization skipped:', err);
  }
}

// CRITICAL: Pass firestoreDatabaseId explicitly for named Enterprise Firestore DB.
// Force HTTP long-polling in browser to prevent WebChannel proxy/iframe 10s backend timeouts.
let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    typeof window !== 'undefined'
      ? {
          experimentalForceLongPolling: true,
          ignoreUndefinedProperties: true
        }
      : {
          ignoreUndefinedProperties: true
        },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = dbInstance;
export const auth = getAuth(app);
export const storage = getStorage(app);

if (typeof window !== 'undefined') {
  console.info('[Klassy Print Firebase Init]', {
    projectId: firebaseConfig.projectId,
    firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
    storageBucket: firebaseConfig.storageBucket,
    appCheckActive
  });
}

// Keep Admin auth session persistent across browser refreshes
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.warn('Auth persistence initialization warning:', err);
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'khushbooyugesh0006@gmail.com';
export const ADMIN_PHONE_DIGITS = '9905542661';
export const ADMIN_PHONE_E164 = '+919905542661';

export function normalizeIndianPhoneToE164(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return null;
}

export function isAuthorizedAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === ADMIN_EMAIL);
}

export function isAuthorizedAdminPhone(phone?: string | null): boolean {
  if (!phone) return false;
  return normalizeIndianPhoneToE164(phone) === ADMIN_PHONE_E164;
}

export function isAuthorizedAdminUser(firebaseUser: User | null): boolean {
  if (!firebaseUser) return false;
  const emailAuthorized =
    Boolean(firebaseUser.emailVerified) && isAuthorizedAdminEmail(firebaseUser.email);
  const phoneAuthorized = isAuthorizedAdminPhone(firebaseUser.phoneNumber);
  return emailAuthorized || phoneAuthorized;
}

export function isUnverifiedAdminEmailUser(firebaseUser: User | null): boolean {
  if (!firebaseUser) return false;
  return !firebaseUser.emailVerified && isAuthorizedAdminEmail(firebaseUser.email);
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  message?: string;
} {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Z]/.test(password)) {
    return { valid: false, message: 'Password must include at least one uppercase letter (A-Z).' };
  }
  if (!/[a-z]/.test(password)) {
    return { valid: false, message: 'Password must include at least one lowercase letter (a-z).' };
  }
  if (!/[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    return { valid: false, message: 'Password must include at least one number or special symbol.' };
  }
  return { valid: true };
}

export function mapFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid Admin Gmail or Password. Please verify credentials or use Forgot Password.';
    case 'auth/invalid-email':
      return 'Please enter a valid Gmail address.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled yet in Firebase Console (Authentication → Sign-in method). Enable Email/Password and Phone providers in Firebase Console.';
    case 'auth/too-many-requests':
      return 'Too many attempts detected. Please wait a few minutes before trying again.';
    case 'auth/requires-recent-login':
      return 'Security verification required: please re-authenticate your session before changing your password.';
    case 'auth/invalid-verification-code':
      return 'Incorrect OTP entered. Please check the 6-digit SMS code and try again.';
    case 'auth/code-expired':
      return 'This OTP has expired. Please request a new OTP.';
    case 'auth/missing-phone-number':
    case 'auth/invalid-phone-number':
      return 'Invalid mobile number format. Use the authorized 10-digit Admin mobile number.';
    case 'auth/captcha-check-failed':
    case 'auth/invalid-app-credential':
      return 'Phone verification check failed. Ensure this website domain is added under Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/unauthorized-domain':
      return 'This domain is not authorized in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/email-already-in-use':
    case 'auth/credential-already-in-use':
      return 'This email or mobile credential is already linked to another sign-in method.';
    case 'auth/provider-already-linked':
      return 'This sign-in method is already linked to your Admin account.';
    case 'auth/weak-password':
      return 'Please choose a stronger password (at least 8 characters with uppercase, lowercase, and numbers).';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing authentication.';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Firebase Authentication. Check your internet connection.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  if (!isAuthorizedAdminUser(result.user)) {
    await signOut(auth);
    throw new Error(
      `Unauthorized account (${result.user.email || 'unknown'}). Only the authorized Klassy Print Admin (${ADMIN_EMAIL}) can sign in.`
    );
  }
  return result.user;
}

export async function signInAdminWithEmailPassword(
  email: string,
  password: string
): Promise<User> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isAuthorizedAdminEmail(normalizedEmail)) {
    throw new Error('Access denied: Only the authorized Store Admin Gmail is permitted.');
  }
  const result = await signInWithEmailAndPassword(auth, normalizedEmail, password);
  return result.user;
}

export async function sendAdminEmailVerification(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function sendAdminPasswordResetEmail(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isAuthorizedAdminEmail(normalizedEmail)) {
    throw new Error('Only the registered Store Admin Gmail ID is authorized for password reset.');
  }
  await sendPasswordResetEmail(auth, normalizedEmail);
}

export function createAdminRecaptchaVerifier(containerId: string): RecaptchaVerifier {
  return new RecaptchaVerifier(auth, containerId, {
    size: 'invisible'
  });
}

export async function sendAdminPhoneOtp(
  phoneInput: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  if (!isAuthorizedAdminPhone(phoneInput)) {
    throw new Error('Access denied: Only the authorized Admin mobile number can request Admin OTP.');
  }
  return signInWithPhoneNumber(auth, ADMIN_PHONE_E164, recaptchaVerifier);
}

export async function linkAdminPhoneNumber(
  user: User,
  phoneInput: string,
  recaptchaVerifier: RecaptchaVerifier
): Promise<ConfirmationResult> {
  if (!isAuthorizedAdminPhone(phoneInput)) {
    throw new Error('Only the authorized Admin mobile number (+91 9905542661) can be linked.');
  }
  return linkWithPhoneNumber(user, ADMIN_PHONE_E164, recaptchaVerifier);
}

export async function reauthenticateAndUpdateAdminPassword(
  user: User,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (!user.email) {
    throw new Error('No email found on active Admin session.');
  }
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    throw new Error(strength.message || 'Weak password.');
  }
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);
  await updatePassword(user, newPassword);
}

export async function reauthenticateWithGoogleAndSetPassword(
  user: User,
  newPassword: string
): Promise<void> {
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    throw new Error(strength.message || 'Weak password.');
  }
  const reauthResult = await reauthenticateWithPopup(user, googleProvider);
  if (!isAuthorizedAdminUser(reauthResult.user)) {
    throw new Error('Re-authentication account does not match authorized Admin.');
  }
  const hasPasswordProvider = reauthResult.user.providerData.some(
    (p) => p.providerId === 'password'
  );
  if (hasPasswordProvider) {
    await updatePassword(reauthResult.user, newPassword);
  } else {
    const emailCred = EmailAuthProvider.credential(ADMIN_EMAIL, newPassword);
    await linkWithCredential(reauthResult.user, emailCred);
  }
}

export async function setOrUpdatePasswordAfterPhoneVerification(
  user: User,
  newPassword: string
): Promise<void> {
  if (!isAuthorizedAdminPhone(user.phoneNumber)) {
    throw new Error('Verified Admin phone session is required before setting password.');
  }
  const strength = validatePasswordStrength(newPassword);
  if (!strength.valid) {
    throw new Error(strength.message || 'Weak password.');
  }
  const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
  if (hasPasswordProvider) {
    await updatePassword(user, newPassword);
  } else {
    const emailCred = EmailAuthProvider.credential(ADMIN_EMAIL, newPassword);
    await linkWithCredential(user, emailCred);
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

// Startup Firestore connection check
export async function testFirestoreConnection(): Promise<boolean> {
  const attempt = async (): Promise<boolean> => {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  };

  try {
    return await attempt();
  } catch (error) {
    const isOfflineErr =
      error instanceof Error &&
      (error.message.includes('the client is offline') ||
        error.message.includes('offline'));

    if (isOfflineErr) {
      // Retry once after a short delay in case transport was still negotiating
      await new Promise((resolve) => setTimeout(resolve, 1200));
      try {
        return await attempt();
      } catch (retryError) {
        if (
          retryError instanceof Error &&
          retryError.message.includes('the client is offline')
        ) {
          console.error('Please check your Firebase configuration (client is offline).');
          return false;
        }
        return true;
      }
    }
    return true;
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface FirebaseErrorDetails {
  code: string;
  message: string;
  userMessage: string;
}

export function extractFirebaseErrorDetails(error: unknown): FirebaseErrorDetails {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : 'unknown';
  const rawMessage = error instanceof Error ? error.message : String(error);

  let hint = '';
  if (code === 'permission-denied') {
    hint =
      'Firestore Security Rules denied this write. Verify you are signed in with verified Admin email (khushbooyugesh0006@gmail.com) or Admin phone (+91 9905542661) and all product fields are valid.';
  } else if (code === 'unauthenticated') {
    hint = 'Admin authentication session expired. Please sign in again.';
  } else if (code === 'resource-exhausted' || code === 'invalid-argument') {
    hint = 'Document payload or image size exceeded Firestore limits.';
  } else if (code === 'unavailable' || code === 'deadline-exceeded') {
    hint = 'Could not reach Firestore servers. Check internet connection.';
  } else if (code === 'storage/unauthorized') {
    hint = 'Firebase Storage bucket rules denied upload permission.';
  } else if (code === 'storage/timeout') {
    hint = 'Firebase Storage upload timed out; using compressed fallback image.';
  }

  const userMessage = hint
    ? `[${code}] ${hint} (${rawMessage})`
    : code && code !== 'unknown'
    ? `[${code}] ${rawMessage}`
    : rawMessage;

  return { code, message: rawMessage, userMessage };
}

export function logFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  extra?: Record<string, unknown>
): FirebaseErrorDetails {
  const details = extractFirebaseErrorDetails(error);
  const errInfo = {
    code: details.code,
    error: details.message,
    operationType,
    path,
    databaseId: firebaseConfig.firestoreDatabaseId,
    projectId: firebaseConfig.projectId,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      phoneNumber: auth.currentUser?.phoneNumber,
      isAnonymous: auth.currentUser?.isAnonymous,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    ...(extra ? { extra } : {})
  };
  console.error('[Klassy Print Firestore Error]', errInfo);
  return details;
}

export async function uploadProductImageToStorage(
  blobOrFile: Blob,
  filenameHint = 'product.jpg'
): Promise<string> {
  const safeName = filenameHint.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const objectPath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName}`;
  const storageRef = ref(storage, objectPath);

  console.info('[Klassy Print Storage] Attempting upload', {
    bucket: firebaseConfig.storageBucket,
    objectPath,
    bytes: blobOrFile.size,
    contentType: blobOrFile.type || 'image/jpeg',
    authUid: auth.currentUser?.uid || null
  });

  try {
    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const uploadPromise = uploadBytes(storageRef, blobOrFile, {
      contentType: blobOrFile.type || 'image/jpeg'
    });
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => {
        const timeoutErr = Object.assign(new Error('Storage upload timed out after 8000ms.'), {
          code: 'storage/timeout'
        });
        reject(timeoutErr);
      }, 8000);
    });
    const snap = await Promise.race([uploadPromise, timeoutPromise]).finally(() => {
      if (timeoutHandle) clearTimeout(timeoutHandle);
    });
    const downloadUrl = await getDownloadURL(snap.ref);
    console.info('[Klassy Print Storage] Upload succeeded:', downloadUrl);
    return downloadUrl;
  } catch (error) {
    const details = extractFirebaseErrorDetails(error);
    console.error('[Klassy Print Storage Error]', {
      code: details.code,
      message: details.message,
      bucket: firebaseConfig.storageBucket,
      objectPath
    });
    throw error;
  }
}

export async function uploadStoreAssetToStorage(
  blobOrFile: Blob,
  folder = 'festivals',
  filenameHint = 'banner.jpg'
): Promise<string> {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40) || 'festivals';
  const safeName = filenameHint.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
  const objectPath = `store/${safeFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safeName}`;
  const storageRef = ref(storage, objectPath);

  let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
  const uploadPromise = uploadBytes(storageRef, blobOrFile, {
    contentType: blobOrFile.type || 'image/jpeg'
  });
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      reject(
        Object.assign(new Error('Storage upload timed out after 8000ms.'), {
          code: 'storage/timeout'
        })
      );
    }, 8000);
  });
  const snap = await Promise.race([uploadPromise, timeoutPromise]).finally(() => {
    if (timeoutHandle) clearTimeout(timeoutHandle);
  });
  return getDownloadURL(snap.ref);
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const details = logFirestoreError(error, operationType, path);
  throw new Error(JSON.stringify({ error: details.message, code: details.code, operationType, path }));
}

