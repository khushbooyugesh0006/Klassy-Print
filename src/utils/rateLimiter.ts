interface RateLimitState {
  timestamps: number[];
  blockedUntil: number;
}

function readState(key: string): RateLimitState {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RateLimitState>;
      return {
        timestamps: Array.isArray(parsed.timestamps)
          ? parsed.timestamps.filter((t) => typeof t === 'number')
          : [],
        blockedUntil: typeof parsed.blockedUntil === 'number' ? parsed.blockedUntil : 0
      };
    }
  } catch {
    // ignore storage errors
  }
  return { timestamps: [], blockedUntil: 0 };
}

function writeState(key: string, state: RateLimitState): void {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; waitSeconds: number } {
  const now = Date.now();
  const state = readState(key);

  if (state.blockedUntil > now) {
    return {
      allowed: false,
      waitSeconds: Math.ceil((state.blockedUntil - now) / 1000)
    };
  }

  const recent = state.timestamps.filter((t) => now - t < windowMs);
  if (recent.length >= maxAttempts) {
    const oldest = recent[0];
    const remainingMs = Math.max(1000, windowMs - (now - oldest));
    return {
      allowed: false,
      waitSeconds: Math.ceil(remainingMs / 1000)
    };
  }

  return { allowed: true, waitSeconds: 0 };
}

export function recordRateLimitAttempt(
  key: string,
  maxAttempts: number,
  windowMs: number,
  lockoutMs: number
): { blocked: boolean; waitSeconds: number } {
  const now = Date.now();
  const state = readState(key);
  const recent = [...state.timestamps.filter((t) => now - t < windowMs), now];

  let blockedUntil = state.blockedUntil > now ? state.blockedUntil : 0;
  if (recent.length >= maxAttempts) {
    blockedUntil = now + lockoutMs;
  }

  writeState(key, { timestamps: recent, blockedUntil });
  return {
    blocked: blockedUntil > now,
    waitSeconds: blockedUntil > now ? Math.ceil((blockedUntil - now) / 1000) : 0
  };
}

export function clearRateLimit(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage errors
  }
}
