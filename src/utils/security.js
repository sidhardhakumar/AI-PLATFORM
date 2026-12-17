/**
 * Sanitizes user input to prevent XSS / HTML injection.
 */
export function sanitizeInput(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .trim();
}

/**
 * Generates a UUID-safe filename and strips dangerous characters.
 */
export function generateSafeFilename(originalName) {
  const ext = (originalName.split('.').pop() || 'bin')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  const uuid =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${uuid}.${ext}`;
}

/**
 * Masks a phone/WhatsApp number for UI display (e.g. +91 98XXXXXX10).
 */
export function maskPhoneNumber(phone) {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.length < 10) return 'Hidden';
  const last10 = digits.slice(-10);
  return `+91 ${last10.slice(0, 2)}XXXXXX${last10.slice(-2)}`;
}

/**
 * Simple in-memory / localStorage rate limiter for login attempts.
 * Locks for 5 minutes after 5 failed attempts.
 */
const LOGIN_ATTEMPT_KEY = 'ai_showcase_login_attempts';
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;

export function checkLoginRateLimit() {
  try {
    const raw = localStorage.getItem(LOGIN_ATTEMPT_KEY);
    if (!raw) return { allowed: true, remainingMs: 0 };
    const { count, lockedUntil } = JSON.parse(raw);
    if (lockedUntil && Date.now() < lockedUntil) {
      return { allowed: false, remainingMs: lockedUntil - Date.now() };
    }
    if (lockedUntil && Date.now() >= lockedUntil) {
      localStorage.removeItem(LOGIN_ATTEMPT_KEY);
      return { allowed: true, remainingMs: 0 };
    }
    return { allowed: count < MAX_ATTEMPTS, remainingMs: 0 };
  } catch {
    return { allowed: true, remainingMs: 0 };
  }
}

export function recordFailedLogin() {
  try {
    const raw = localStorage.getItem(LOGIN_ATTEMPT_KEY);
    const current = raw ? JSON.parse(raw) : { count: 0, lockedUntil: null };
    const nextCount = (current.count || 0) + 1;
    const lockedUntil = nextCount >= MAX_ATTEMPTS ? Date.now() + LOCK_DURATION_MS : null;
    localStorage.setItem(
      LOGIN_ATTEMPT_KEY,
      JSON.stringify({ count: nextCount, lockedUntil })
    );
    return { count: nextCount, lockedUntil };
  } catch {
    return { count: 1, lockedUntil: null };
  }
}

export function clearLoginAttempts() {
  localStorage.removeItem(LOGIN_ATTEMPT_KEY);
}
