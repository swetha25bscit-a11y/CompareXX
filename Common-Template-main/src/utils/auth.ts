import { AccessLevel, deriveAccessLevel } from './rbac';

export type UserRole =
  | 'VP, Safety & EHS'
  | 'EHS Manager'
  | 'Safety Officer'
  | 'Site Supervisor'
  | 'Compliance Auditor'
  | 'Field Worker';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  accessLevel: AccessLevel;
  initials: string;
  saltHex: string;
  hashHex: string;
  createdAt: string;
}

export interface AuthSession {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  accessLevel: AccessLevel;
  initials: string;
  token: string;
  issuedAt: number;
  expiresAt: number;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  checks: {
    length: boolean;
    upper: boolean;
    lower: boolean;
    number: boolean;
    special: boolean;
  };
}

const USERS_KEY = 'safora-users-v1';
const SESSION_KEY = 'safora-ehs-session-v1';
const LOCKOUT_KEY = 'safora-auth-lockout-v1';
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 60 * 1000; // 1 minute cooldown
const SESSION_TTL_SHORT_MS = 8 * 60 * 60 * 1000; // 8 hours
const SESSION_TTL_LONG_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const DEMO_EMAIL = 'elena.vance@safora.io';
export const DEMO_PASS = 'Safora@2026';
export const DEMO_USER_EMAIL = 'alex.rivera@safora.io';
export const DEMO_USER_PASS = 'User@2026';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const buffer = new ArrayBuffer(hex.length / 2);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function randomHex(byteLength: number): string {
  const buf = new Uint8Array(byteLength);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

/** Constant-time string equality check to reduce timing side channels */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/** Hash password with Web Crypto PBKDF2-SHA256 + per-user random salt */
export async function hashPassword(password: string, saltHex?: string): Promise<{
  saltHex: string;
  hashHex: string;
}> {
  const actualSaltHex = saltHex ?? randomHex(16);
  const saltBytes = hexToBytes(actualSaltHex);
  const encoder = new TextEncoder();

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    saltHex: actualSaltHex,
    hashHex: bytesToHex(new Uint8Array(derivedBits)),
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };

  const passed = Object.values(checks).filter(Boolean).length;
  const score = Math.min(4, Math.max(0, passed - (password.length < 8 ? 1 : 0))) as 0 | 1 | 2 | 3 | 4;
  const labels: PasswordStrength['label'][] = ['Very Weak', 'Weak', 'Fair', 'Strong', 'Very Strong'];

  return { score, label: labels[score], checks };
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SE';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function readUsers(): StoredUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) return JSON.parse(raw) as StoredUserRecord[];
  } catch {
    // ignore storage errors
  }
  return [];
}

function writeUsers(users: StoredUserRecord[]): void {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
}

/** Ensure default Admin & User demo accounts exist with salted PBKDF2 hashes */
export async function ensureDemoUser(): Promise<void> {
  const users = readUsers();
  let changed = false;

  if (!users.some((u) => u.email.toLowerCase() === DEMO_EMAIL)) {
    const { saltHex, hashHex } = await hashPassword(DEMO_PASS);
    users.push({
      id: 'usr-demo-elena',
      name: 'Elena Vance',
      email: DEMO_EMAIL,
      role: 'VP, Safety & EHS',
      accessLevel: 'admin',
      initials: 'EV',
      saltHex,
      hashHex,
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }

  if (!users.some((u) => u.email.toLowerCase() === DEMO_USER_EMAIL)) {
    const { saltHex, hashHex } = await hashPassword(DEMO_USER_PASS);
    users.push({
      id: 'usr-demo-alex',
      name: 'Alex Rivera',
      email: DEMO_USER_EMAIL,
      role: 'Field Worker',
      accessLevel: 'user',
      initials: 'AR',
      saltHex,
      hashHex,
      createdAt: new Date().toISOString(),
    });
    changed = true;
  }

  if (changed) writeUsers(users);
}

export function listPublicUsers(): Omit<StoredUserRecord, 'saltHex' | 'hashHex'>[] {
  return readUsers().map(({ saltHex: _s, hashHex: _h, ...pub }) => ({
    ...pub,
    accessLevel: pub.accessLevel ?? deriveAccessLevel(pub.role),
  }));
}

export function updateUserAccessLevel(
  userId: string,
  accessLevel: AccessLevel
): Omit<StoredUserRecord, 'saltHex' | 'hashHex'>[] {
  const users = readUsers().map((u) =>
    u.id === userId ? { ...u, accessLevel } : u
  );
  writeUsers(users);
  return listPublicUsers();
}

interface LockoutState {
  attempts: number;
  lockedUntil: number | null;
}

function readLockout(): LockoutState {
  try {
    const raw = localStorage.getItem(LOCKOUT_KEY);
    if (raw) return JSON.parse(raw) as LockoutState;
  } catch {
    // ignore
  }
  return { attempts: 0, lockedUntil: null };
}

function writeLockout(state: LockoutState): void {
  try {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function getRemainingLockoutSeconds(): number {
  const state = readLockout();
  if (!state.lockedUntil) return 0;
  const remaining = Math.ceil((state.lockedUntil - Date.now()) / 1000);
  if (remaining <= 0) {
    writeLockout({ attempts: 0, lockedUntil: null });
    return 0;
  }
  return remaining;
}

function recordFailedAttempt(): { lockedSeconds: number; attemptsLeft: number } {
  const current = readLockout();
  const attempts = current.attempts + 1;
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    writeLockout({ attempts, lockedUntil: Date.now() + LOCKOUT_DURATION_MS });
    return { lockedSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000), attemptsLeft: 0 };
  }
  writeLockout({ attempts, lockedUntil: null });
  return { lockedSeconds: 0, attemptsLeft: MAX_FAILED_ATTEMPTS - attempts };
}

function clearFailedAttempts(): void {
  writeLockout({ attempts: 0, lockedUntil: null });
}

function createSession(user: StoredUserRecord, remember: boolean): AuthSession {
  const now = Date.now();
  const session: AuthSession = {
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    accessLevel: user.accessLevel ?? deriveAccessLevel(user.role),
    initials: user.initials,
    token: randomHex(32),
    issuedAt: now,
    expiresAt: now + (remember ? SESSION_TTL_LONG_MS : SESSION_TTL_SHORT_MS),
  };
  try {
    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.removeItem(SESSION_KEY);
    }
  } catch {
    // ignore
  }
  return session;
}

export function loadActiveSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (!session.token || !session.expiresAt || Date.now() >= session.expiresAt) {
      clearSession();
      return null;
    }
    return {
      ...session,
      accessLevel: session.accessLevel ?? deriveAccessLevel(session.role),
    };
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  remember: boolean;
}): Promise<{ ok: true; session: AuthSession } | { ok: false; error: string }> {
  await ensureDemoUser();
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();

  if (name.length < 2) {
    return { ok: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid work email address.' };
  }

  const strength = evaluatePasswordStrength(input.password);
  if (!strength.checks.length || strength.score < 2) {
    return {
      ok: false,
      error: 'Please choose a stronger password (at least 8 characters with mixed case, number, or symbol).',
    };
  }

  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
  }

  const { saltHex, hashHex } = await hashPassword(input.password);
  const newUser: StoredUserRecord = {
    id: `usr-${randomHex(6)}`,
    name,
    email,
    role: input.role,
    accessLevel: deriveAccessLevel(input.role),
    initials: computeInitials(name),
    saltHex,
    hashHex,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  writeUsers(users);
  clearFailedAttempts();

  return { ok: true, session: createSession(newUser, input.remember) };
}

export async function authenticateUser(input: {
  email: string;
  password: string;
  remember: boolean;
}): Promise<{ ok: true; session: AuthSession } | { ok: false; error: string; lockedSeconds?: number }> {
  await ensureDemoUser();

  const locked = getRemainingLockoutSeconds();
  if (locked > 0) {
    return {
      ok: false,
      lockedSeconds: locked,
      error: `Too many failed attempts. Try again in ${locked}s.`,
    };
  }

  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid work email address.' };
  }
  if (!input.password) {
    return { ok: false, error: 'Please enter your password.' };
  }

  const users = readUsers();
  const user = users.find((u) => u.email.toLowerCase() === email);

  if (!user) {
    // Still compute a dummy PBKDF2 hash to keep response timing consistent
    await hashPassword(input.password);
    const fail = recordFailedAttempt();
    return {
      ok: false,
      lockedSeconds: fail.lockedSeconds,
      error:
        fail.lockedSeconds > 0
          ? `Account temporarily locked for ${fail.lockedSeconds}s after repeated failed attempts.`
          : `Invalid email or password. (${fail.attemptsLeft} attempt${fail.attemptsLeft === 1 ? '' : 's'} remaining)`,
    };
  }

  const { hashHex } = await hashPassword(input.password, user.saltHex);
  if (!timingSafeEqual(hashHex, user.hashHex)) {
    const fail = recordFailedAttempt();
    return {
      ok: false,
      lockedSeconds: fail.lockedSeconds,
      error:
        fail.lockedSeconds > 0
          ? `Account temporarily locked for ${fail.lockedSeconds}s after repeated failed attempts.`
          : `Invalid email or password. (${fail.attemptsLeft} attempt${fail.attemptsLeft === 1 ? '' : 's'} remaining)`,
    };
  }

  clearFailedAttempts();
  return { ok: true, session: createSession(user, input.remember) };
}
