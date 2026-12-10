import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral strong fallback per server boot if SESSION_SECRET is not provided in environment
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const RAZORPAY_KEY_ID = (process.env.RAZORPAY_KEY_ID || '').trim();
const RAZORPAY_KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || '').trim();
const RAZORPAY_MODE: 'test' | 'live' | 'unconfigured' =
  !RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET
    ? 'unconfigured'
    : RAZORPAY_KEY_ID.startsWith('rzp_live_')
    ? 'live'
    : 'test';
const COOKIE_NAME = 'klassy_csid';
const OTP_TTL_MS = 5 * 60 * 1000;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

interface OtpChallenge {
  challengeId: string;
  mobile: string;
  name: string;
  otpHash: string;
  expiresAt: number;
  attempts: number;
}

interface CustomerSession {
  sessionId: string;
  mobile: string;
  name: string;
  createdAt: number;
  expiresAt: number;
}

interface SignedSessionPayload {
  sid: string;
  mob: string;
  name: string;
  otp: true;
  iat: number;
  exp: number;
}

interface RazorpayOrderRecord {
  rzpOrderId: string;
  sessionId: string;
  amountPaise: number;
  currency: string;
  createdAt: number;
  verifiedPaymentId?: string;
}

const otpChallenges = new Map<string, OtpChallenge>();
const activeSessions = new Map<string, CustomerSession>();
const revokedSessionIds = new Set<string>();
const razorpayOrderRecords = new Map<string, RazorpayOrderRecord>();
const consumedPaymentIds = new Map<string, string>();
const RAZORPAY_ORDER_TTL_MS = 2 * 60 * 60 * 1000;

function cleanupExpiredState(): void {
  const now = Date.now();
  for (const [id, ch] of otpChallenges.entries()) {
    if (ch.expiresAt <= now) {
      otpChallenges.delete(id);
    }
  }
  for (const [id, sess] of activeSessions.entries()) {
    if (sess.expiresAt <= now) {
      activeSessions.delete(id);
    }
  }
  for (const [rzpOrderId, rec] of razorpayOrderRecords.entries()) {
    if (now - rec.createdAt > RAZORPAY_ORDER_TTL_MS) {
      razorpayOrderRecords.delete(rzpOrderId);
    }
  }
  if (revokedSessionIds.size > 5000) {
    revokedSessionIds.clear();
  }
  if (consumedPaymentIds.size > 5000) {
    consumedPaymentIds.clear();
  }
}

function hashOtp(otp: string, challengeId: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${challengeId}:${otp}`)
    .digest('hex');
}

function signSessionToken(payload: SignedSessionPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifySessionToken(token: string): SignedSessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<SignedSessionPayload>;

    if (
      typeof parsed.sid !== 'string' ||
      typeof parsed.mob !== 'string' ||
      typeof parsed.name !== 'string' ||
      parsed.otp !== true ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.iat !== 'number'
    ) {
      return null;
    }

    if (parsed.exp <= Date.now()) {
      return null;
    }

    if (revokedSessionIds.has(parsed.sid)) {
      return null;
    }

    const active = activeSessions.get(parsed.sid);
    if (active && active.expiresAt <= Date.now()) {
      return null;
    }
    if (!active) {
      activeSessions.set(parsed.sid, {
        sessionId: parsed.sid,
        mobile: parsed.mob,
        name: parsed.name,
        createdAt: parsed.iat,
        expiresAt: parsed.exp
      });
    }

    return parsed as SignedSessionPayload;
  } catch {
    return null;
  }
}

interface PaymentProofPayload {
  sid: string;
  rzpOrderId: string;
  rzpPaymentId: string;
  amountPaise: number;
  exp: number;
}

function signPaymentProofToken(payload: PaymentProofPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`pay:${encodedPayload}`)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifyPaymentProofToken(token: string): PaymentProofPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`pay:${encodedPayload}`)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<PaymentProofPayload>;
    if (
      typeof parsed.sid !== 'string' ||
      typeof parsed.rzpOrderId !== 'string' ||
      typeof parsed.rzpPaymentId !== 'string' ||
      typeof parsed.amountPaise !== 'number' ||
      typeof parsed.exp !== 'number' ||
      parsed.exp <= Date.now()
    ) {
      return null;
    }
    return parsed as PaymentProofPayload;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const pair of cookieHeader.split(';')) {
    const idx = pair.indexOf('=');
    if (idx <= 0) continue;
    const key = pair.slice(0, idx).trim();
    const val = pair.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

function setSessionCookie(req: Request, res: Response, token: string): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'Max-Age=0'
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function extractAuthenticatedSession(req: Request): { payload: SignedSessionPayload; token: string } | null {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    const payload = verifySessionToken(bearerToken);
    if (payload) {
      return { payload, token: bearerToken };
    }
    return null;
  }

  const cookies = parseCookies(req.headers.cookie);
  const cookieToken = cookies[COOKIE_NAME];
  if (cookieToken) {
    const payload = verifySessionToken(cookieToken);
    if (payload) {
      return { payload, token: cookieToken };
    }
  }

  return null;
}

function normalizeTenDigitMobile(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const digits = input.replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  return null;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  const allowedOrigins = new Set(
    [
      'https://perfect-slate-6ghtt.web.app',
      'https://perfect-slate-6ghtt.firebaseapp.com',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      process.env.APP_URL || ''
    ]
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  );

  app.use((req, res, next) => {
    const reqOrigin = typeof req.headers.origin === 'string' ? req.headers.origin.replace(/\/+$/, '') : '';
    if (reqOrigin && allowedOrigins.has(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    }
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // 1. Request 4-Digit WhatsApp OTP Challenge
  app.post('/api/customer-auth/request-otp', (req: Request, res: Response) => {
    cleanupExpiredState();
    const mobile = normalizeTenDigitMobile(req.body?.mobile);
    if (!mobile) {
      res.status(400).json({
        error: 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें (Please enter a valid 10-digit mobile number).'
      });
      return;
    }

    const rawName = typeof req.body?.name === 'string' ? req.body.name.trim().slice(0, 120) : '';
    const challengeId = `otp_${crypto.randomBytes(12).toString('hex')}`;
    const otp = String(crypto.randomInt(1000, 10000));
    const otpHash = hashOtp(otp, challengeId);

    otpChallenges.set(challengeId, {
      challengeId,
      mobile,
      name: rawName,
      otpHash,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0
    });

    const whatsappText = `Klassy Print Verification OTP for mobile +91${mobile} is ${otp}`;
    const whatsappUrl = `https://wa.me/91${mobile}?text=${encodeURIComponent(whatsappText)}`;

    res.status(200).json({
      challengeId,
      whatsappUrl,
      expiresInSeconds: Math.floor(OTP_TTL_MS / 1000)
    });
  });

  // 2. Verify 4-Digit WhatsApp OTP & Issue Authenticated Session Token
  app.post('/api/customer-auth/verify-otp', (req: Request, res: Response) => {
    cleanupExpiredState();
    const challengeId = typeof req.body?.challengeId === 'string' ? req.body.challengeId.trim() : '';
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.replace(/\D/g, '') : '';

    if (!challengeId || otp.length !== 4) {
      res.status(400).json({
        error: 'कृपया सभी 4 अंक दर्ज करें (Please enter all 4 digits).'
      });
      return;
    }

    const challenge = otpChallenges.get(challengeId);
    if (!challenge || challenge.expiresAt <= Date.now()) {
      otpChallenges.delete(challengeId);
      res.status(401).json({
        error: 'OTP की समय-सीमा समाप्त हो गई है। कृपया नया OTP भेजें।'
      });
      return;
    }

    challenge.attempts += 1;
    if (challenge.attempts > MAX_OTP_ATTEMPTS) {
      otpChallenges.delete(challengeId);
      res.status(429).json({
        error: 'बहुत अधिक गलत प्रयास हुए। कृपया नया OTP प्राप्त करें।'
      });
      return;
    }

    const expectedBuf = Buffer.from(challenge.otpHash, 'utf8');
    const actualBuf = Buffer.from(hashOtp(otp, challengeId), 'utf8');
    if (expectedBuf.length !== actualBuf.length || !crypto.timingSafeEqual(expectedBuf, actualBuf)) {
      res.status(401).json({
        error: 'गलत OTP! कृपया सही 4 अंकों का OTP दर्ज करें जो आपके नंबर पर भेजा गया है।'
      });
      return;
    }

    // Consume single-use challenge
    otpChallenges.delete(challengeId);

    const sessionId = `cs_${crypto.randomBytes(16).toString('hex')}`;
    const now = Date.now();
    const expiresAt = now + SESSION_TTL_MS;
    const customerName = challenge.name || `Customer ${challenge.mobile.slice(-4)}`;

    activeSessions.set(sessionId, {
      sessionId,
      mobile: challenge.mobile,
      name: customerName,
      createdAt: now,
      expiresAt
    });

    const token = signSessionToken({
      sid: sessionId,
      mob: challenge.mobile,
      name: customerName,
      otp: true,
      iat: now,
      exp: expiresAt
    });

    setSessionCookie(req, res, token);

    res.status(200).json({
      authenticated: true,
      token,
      sessionId,
      mobile: challenge.mobile,
      name: customerName,
      expiresAt
    });
  });

  // 3. Check Active Verified Session
  app.get('/api/customer-auth/session', (req: Request, res: Response) => {
    cleanupExpiredState();
    const authResult = extractAuthenticatedSession(req);
    if (!authResult) {
      res.status(401).json({ authenticated: false });
      return;
    }

    res.status(200).json({
      authenticated: true,
      token: authResult.token,
      sessionId: authResult.payload.sid,
      mobile: authResult.payload.mob,
      name: authResult.payload.name,
      expiresAt: authResult.payload.exp
    });
  });

  // 4. Logout & Immediately Revoke Session
  app.post('/api/customer-auth/logout', (req: Request, res: Response) => {
    const authResult = extractAuthenticatedSession(req);
    if (authResult) {
      revokedSessionIds.add(authResult.payload.sid);
      activeSessions.delete(authResult.payload.sid);
    }
    clearSessionCookie(req, res);
    res.status(200).json({ loggedOut: true });
  });

  // 5. Payment Gateway Availability & Server-Side Razorpay Order / Verification Endpoints
  app.get('/api/payments/config', (_req: Request, res: Response) => {
    const enabled = Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);
    res.status(200).json({
      onlinePaymentEnabled: enabled,
      gateway: 'razorpay',
      mode: RAZORPAY_MODE,
      keyId: enabled ? RAZORPAY_KEY_ID : null
    });
  });

  app.post('/api/payments/create-order', async (req: Request, res: Response) => {
    cleanupExpiredState();
    const authResult = extractAuthenticatedSession(req);
    if (!authResult) {
      res.status(401).json({
        error: 'भुगतान शुरू करने के लिए कृपया WhatsApp OTP से लॉगिन करें।'
      });
      return;
    }

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      res.status(503).json({
        error: 'Razorpay Test Keys (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured in server environment variables.'
      });
      return;
    }

    const amountInr = Number(req.body?.amount);
    if (!Number.isFinite(amountInr) || amountInr < 1 || amountInr > 5000000) {
      res.status(400).json({ error: 'Invalid payment amount.' });
      return;
    }

    const amountPaise = Math.round(amountInr * 100);
    const receipt = `kyg_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`.slice(0, 40);
    const basicAuth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');

    try {
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basicAuth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes: {
            mobile: authResult.payload.mob,
            sessionId: authResult.payload.sid
          }
        })
      });

      const rzpData = (await rzpRes.json().catch(() => ({}))) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };
      if (!rzpRes.ok || !rzpData?.id) {
        res.status(502).json({
          error: rzpData?.error?.description || 'Could not initialize Razorpay payment order.'
        });
        return;
      }

      const authoritativeAmountPaise = Number(rzpData.amount ?? amountPaise);
      const currency = rzpData.currency || 'INR';
      razorpayOrderRecords.set(rzpData.id, {
        rzpOrderId: rzpData.id,
        sessionId: authResult.payload.sid,
        amountPaise: authoritativeAmountPaise,
        currency,
        createdAt: Date.now()
      });

      res.status(200).json({
        id: rzpData.id,
        amount: authoritativeAmountPaise,
        currency,
        keyId: RAZORPAY_KEY_ID,
        mode: RAZORPAY_MODE
      });
    } catch {
      res.status(502).json({ error: 'Could not connect to Razorpay gateway. Please try again.' });
    }
  });

  app.post('/api/payments/verify', async (req: Request, res: Response) => {
    cleanupExpiredState();
    const authResult = extractAuthenticatedSession(req);
    if (!authResult) {
      res.status(401).json({ error: 'Authentication required to verify payment.' });
      return;
    }

    if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
      res.status(503).json({ error: 'Payment gateway not configured on server.' });
      return;
    }

    const rzpOrderId = typeof req.body?.razorpay_order_id === 'string' ? req.body.razorpay_order_id.trim() : '';
    const rzpPaymentId = typeof req.body?.razorpay_payment_id === 'string' ? req.body.razorpay_payment_id.trim() : '';
    const rzpSignature = typeof req.body?.razorpay_signature === 'string' ? req.body.razorpay_signature.trim() : '';
    const clientAmountInr = Number(req.body?.amount);

    if (!rzpOrderId || !rzpPaymentId || !rzpSignature || !Number.isFinite(clientAmountInr) || clientAmountInr < 1) {
      res.status(400).json({ error: 'Incomplete Razorpay verification payload.' });
      return;
    }

    const expectedSig = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${rzpOrderId}|${rzpPaymentId}`)
      .digest('hex');

    const providedBuf = Buffer.from(rzpSignature, 'utf8');
    const expectedBuf = Buffer.from(expectedSig, 'utf8');
    if (providedBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(providedBuf, expectedBuf)) {
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }

    let authoritativePaise = Math.round(clientAmountInr * 100);
    const existingRecord = razorpayOrderRecords.get(rzpOrderId);
    if (existingRecord) {
      if (existingRecord.sessionId !== authResult.payload.sid) {
        res.status(403).json({ error: 'Payment order does not belong to the active customer session.' });
        return;
      }
      authoritativePaise = existingRecord.amountPaise;
      existingRecord.verifiedPaymentId = rzpPaymentId;
    } else {
      try {
        const basicAuth = Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString('base64');
        const orderRes = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(rzpOrderId)}`, {
          method: 'GET',
          headers: { Authorization: `Basic ${basicAuth}` }
        });
        const orderInfo = (await orderRes.json().catch(() => ({}))) as { amount?: number };
        if (orderRes.ok && typeof orderInfo?.amount === 'number' && Number.isFinite(orderInfo.amount)) {
          authoritativePaise = orderInfo.amount;
        }
      } catch {
        // Signature already verified with RAZORPAY_KEY_SECRET; retain client amount fallback if order lookup fails
      }
    }

    const paymentProofToken = signPaymentProofToken({
      sid: authResult.payload.sid,
      rzpOrderId,
      rzpPaymentId,
      amountPaise: authoritativePaise,
      exp: Date.now() + 30 * 60 * 1000
    });

    res.status(200).json({
      verified: true,
      signatureVerified: true,
      paymentId: rzpPaymentId,
      orderId: rzpOrderId,
      mode: RAZORPAY_MODE,
      paymentProofToken
    });
  });

  // 6. Server-Side Order Placement Authorization Gate (Blocks unauthenticated/logged-out orders)
  app.post('/api/orders/authorize', (req: Request, res: Response) => {
    cleanupExpiredState();
    const authResult = extractAuthenticatedSession(req);
    if (!authResult) {
      res.status(401).json({
        error: 'ऑर्डर करने के लिए लॉगिन और OTP सत्यापन आवश्यक है (Authentication required to place order).'
      });
      return;
    }

    const orderId = typeof req.body?.orderId === 'string' ? req.body.orderId.trim() : '';
    const customerMobile = normalizeTenDigitMobile(req.body?.customerMobile);
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const paymentMethod = req.body?.paymentMethod;
    const deliveryType = req.body?.deliveryType;
    const paymentProofToken =
      typeof req.body?.paymentProofToken === 'string' ? req.body.paymentProofToken.trim() : '';
    const total = Number(req.body?.total);
    const subtotal = Number(req.body?.subtotal);

    if (!orderId || !/^[a-zA-Z0-9_-]{3,128}$/.test(orderId)) {
      res.status(400).json({ error: 'Invalid order identifier.' });
      return;
    }

    if (!customerMobile) {
      res.status(400).json({ error: 'Valid 10-digit shipping mobile number is required.' });
      return;
    }

    if (items.length < 1 || items.length > 50) {
      res.status(400).json({ error: 'Order must contain at least 1 product item.' });
      return;
    }

    for (const item of items) {
      if (
        !item ||
        typeof item !== 'object' ||
        typeof item.productId !== 'string' ||
        !item.productId.trim() ||
        !Number.isFinite(Number(item.price)) ||
        Number(item.price) < 0 ||
        !Number.isFinite(Number(item.quantity)) ||
        Number(item.quantity) < 1
      ) {
        res.status(400).json({ error: 'Invalid order item details.' });
        return;
      }
    }

    if (!Number.isFinite(total) || total < 0 || !Number.isFinite(subtotal) || subtotal < 0) {
      res.status(400).json({ error: 'Invalid order totals.' });
      return;
    }

    if (!['UPI', 'COD', 'Online Payment'].includes(String(paymentMethod))) {
      res.status(400).json({ error: 'Invalid payment method.' });
      return;
    }

    if (!['delivery', 'pickup'].includes(String(deliveryType))) {
      res.status(400).json({ error: 'Invalid delivery preference.' });
      return;
    }

    let verifiedPaymentStatus: 'Pending' | 'Paid' = 'Pending';
    let paymentReference: string | undefined;
    let razorpayOrderId: string | undefined;

    const gatewayConfigured = Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);
    if ((paymentMethod === 'UPI' || paymentMethod === 'Online Payment') && total > 0 && gatewayConfigured && !paymentProofToken) {
      res.status(400).json({
        error: 'Verified Razorpay payment proof is required for online orders.'
      });
      return;
    }

    if (paymentProofToken) {
      const paymentProof = verifyPaymentProofToken(paymentProofToken);
      const expectedPaise = Math.round(total * 100);
      if (
        !paymentProof ||
        paymentProof.sid !== authResult.payload.sid ||
        Math.abs(paymentProof.amountPaise - expectedPaise) > 100
      ) {
        res.status(400).json({
          error: 'Payment verification proof is invalid or mismatched. Please retry online payment.'
        });
        return;
      }
      const alreadyBoundOrderId = consumedPaymentIds.get(paymentProof.rzpPaymentId);
      if (alreadyBoundOrderId && alreadyBoundOrderId !== orderId) {
        res.status(409).json({
          error: 'This payment reference has already been used for another order.'
        });
        return;
      }
      consumedPaymentIds.set(paymentProof.rzpPaymentId, orderId);
      verifiedPaymentStatus = 'Paid';
      paymentReference = paymentProof.rzpPaymentId;
      razorpayOrderId = paymentProof.rzpOrderId;
    }

    const proofHex = crypto
      .createHmac('sha256', SESSION_SECRET)
      .update(`${authResult.payload.sid}:${orderId}:${authResult.payload.mob}:${Date.now()}:${crypto.randomBytes(8).toString('hex')}`)
      .digest('hex');

    const orderVerificationToken = `kpa_${proofHex}`;

    res.status(200).json({
      authorized: true,
      sessionId: authResult.payload.sid,
      verifiedMobile: authResult.payload.mob,
      otpVerified: true,
      orderVerificationToken,
      verifiedPaymentStatus,
      paymentMode: RAZORPAY_MODE,
      ...(paymentReference ? { paymentReference } : {}),
      ...(razorpayOrderId ? { razorpayOrderId } : {})
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(`[Klassy Print Server] Listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`);
  });
}

void startServer().catch((err) => {
  console.error('[Klassy Print Server] Fatal startup error:', err);
  process.exit(1);
});
