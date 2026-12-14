import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

interface ServerAdminRecord {
  id: string;
  name: string;
  username: string;
  email: string;
  role:
    | 'Super Admin'
    | 'Finance Lead'
    | 'Finance Officer'
    | 'Operations Lead'
    | 'Audit Manager'
    | 'Compliance Auditor'
    | 'Customer Support'
    | 'Support Lead';
  status: 'active' | 'suspended';
  phone: string;
  createdAt: string;
  lastActive: string;
  passwordSalt: string;
  passwordHash: string;
}

type PublicAdminRecord = Omit<ServerAdminRecord, 'passwordSalt' | 'passwordHash'>;

const ALLOWED_ROLES = new Set<ServerAdminRecord['role']>([
  'Super Admin',
  'Finance Lead',
  'Finance Officer',
  'Operations Lead',
  'Audit Manager',
  'Compliance Auditor',
  'Customer Support',
  'Support Lead',
]);

// Runtime-generated signing key with optional process.env override
const SESSION_SECRET =
  (process.env.ADMIN_SESSION_SECRET || '').trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Firebase project ID for verifying Google Sign-In ID tokens
function loadFirebaseProjectId(): string {
  const fromEnv = (process.env.FIREBASE_PROJECT_ID || '').trim();
  if (fromEnv) return fromEnv;
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw);
    if (typeof parsed?.projectId === 'string' && parsed.projectId.trim()) {
      return parsed.projectId.trim();
    }
  } catch {
    // Fallback below
  }
  return 'kempt-forcaster-rc9s2';
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();
const FIREBASE_JWKS_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const OWNER_ADMIN_GOOGLE_EMAIL = 'kinginthenorth952@gmail.com';

interface CachedJwks {
  keys: Record<string, crypto.JsonWebKey>;
  expiresAt: number;
}

let cachedJwks: CachedJwks | null = null;

async function fetchFirebaseJwks(forceRefresh = false): Promise<Record<string, crypto.JsonWebKey>> {
  const now = Date.now();
  if (!forceRefresh && cachedJwks && now < cachedJwks.expiresAt) {
    return cachedJwks.keys;
  }

  const res = await fetch(FIREBASE_JWKS_URL, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Failed to load verification keys (${res.status})`);
  }

  const data = (await res.json()) as { keys?: Array<crypto.JsonWebKey & { kid?: string }> };
  const keyMap: Record<string, crypto.JsonWebKey> = {};
  if (Array.isArray(data?.keys)) {
    for (const key of data.keys) {
      if (key && typeof key.kid === 'string' && key.kid) {
        keyMap[key.kid] = key;
      }
    }
  }

  let maxAgeSec = 3600;
  const cacheControl = res.headers.get('cache-control') || '';
  const match = cacheControl.match(/max-age=(\d+)/i);
  if (match) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed > 60) {
      maxAgeSec = parsed;
    }
  }

  cachedJwks = {
    keys: keyMap,
    expiresAt: now + maxAgeSec * 1000,
  };
  return keyMap;
}

interface VerifiedFirebaseToken {
  sub: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseToken | null> {
  if (!idToken || typeof idToken !== 'string' || idToken.length > 8192) {
    return null;
  }
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  let header: { alg?: string; kid?: string };
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(Buffer.from(headerB64, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
  } catch {
    return null;
  }

  if (header?.alg !== 'RS256' || typeof header?.kid !== 'string' || !header.kid) {
    return null;
  }

  let keys = await fetchFirebaseJwks(false);
  let jwk = keys[header.kid];
  if (!jwk) {
    keys = await fetchFirebaseJwks(true);
    jwk = keys[header.kid];
  }
  if (!jwk) return null;

  try {
    const publicKey = crypto.createPublicKey({ key: jwk, format: 'jwk' });
    const signedData = Buffer.from(`${headerB64}.${payloadB64}`, 'utf8');
    const signature = Buffer.from(sigB64, 'base64url');
    const isSigValid = crypto.verify('RSA-SHA256', signedData, publicKey, signature);
    if (!isSigValid) return null;
  } catch {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`;
  const aud = payload.aud;
  const iss = payload.iss;
  const sub = payload.sub;
  const exp = payload.exp;
  const iat = payload.iat;
  const authTime = payload.auth_time;
  const email = payload.email;
  const emailVerified = payload.email_verified;

  if (aud !== FIREBASE_PROJECT_ID || iss !== expectedIssuer) return null;
  if (typeof sub !== 'string' || !sub || sub.length > 128) return null;
  if (typeof exp !== 'number' || exp <= nowSec) return null;
  if (typeof iat !== 'number' || iat > nowSec + 300) return null;
  if (typeof authTime === 'number' && authTime > nowSec + 300) return null;
  if (emailVerified !== true || typeof email !== 'string' || !email.includes('@')) return null;

  return {
    sub,
    email: email.trim().toLowerCase(),
    emailVerified: true,
    name: typeof payload.name === 'string' ? payload.name.trim() : undefined,
  };
}

function getAuthorizedGoogleEmails(): string[] {
  const raw = (process.env.ADMIN_GOOGLE_EMAIL || '').trim();
  const list = raw
    ? raw
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean)
    : [];
  if (!list.includes(OWNER_ADMIN_GOOGLE_EMAIL)) {
    list.push(OWNER_ADMIN_GOOGLE_EMAIL);
  }
  return list;
}

// In-memory admin store (never persisted as plaintext files on disk)
const adminStore: ServerAdminRecord[] = [];
const activeGoogleAdmins = new Map<string, PublicAdminRecord>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function hashServerPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyServerPassword(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function constantTimeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getEnvAdminCredentials(): { username: string; password: string } | null {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const password = (process.env.ADMIN_PASSWORD || '').trim();
  if (!username || !password) return null;
  return { username, password };
}

function toPublicAdmin(record: ServerAdminRecord): PublicAdminRecord {
  const { passwordSalt: _s, passwordHash: _h, ...safe } = record;
  return safe;
}

function signSessionToken(adminId: string, username: string, role: string): string {
  const payload = {
    sub: adminId,
    usr: username,
    role,
    iat: Date.now(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(
  token: string
): { sub: string; usr: string; role: string; exp: number } | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!constantTimeCompare(signature, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function resolveAuthenticatedAdmin(req: express.Request): PublicAdminRecord | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const claims = verifySessionToken(token);
  if (!claims) return null;

  const envCreds = getEnvAdminCredentials();
  if (envCreds && claims.sub === 'adm-env-root' && claims.usr === envCreds.username) {
    return {
      id: 'adm-env-root',
      name: 'System Invest Super Admin',
      username: envCreds.username,
      email: `${envCreds.username}@systeminvest.com`,
      role: 'Super Admin',
      status: 'active',
      phone: '',
      createdAt: new Date().toISOString().split('T')[0],
      lastActive: 'Active Now',
    };
  }

  if (claims.sub === 'adm-google-owner') {
    const cachedGoogle = activeGoogleAdmins.get(claims.usr.toLowerCase());
    if (cachedGoogle) return cachedGoogle;
    if (getAuthorizedGoogleEmails().includes(claims.usr.toLowerCase())) {
      return {
        id: 'adm-google-owner',
        name: 'System Invest Super Admin',
        username: claims.usr.split('@')[0] || 'owner',
        email: claims.usr,
        role: 'Super Admin',
        status: 'active',
        phone: '',
        createdAt: new Date().toISOString().split('T')[0],
        lastActive: 'Active Now',
      };
    }
  }

  const matched = adminStore.find((m) => m.id === claims.sub);
  if (!matched || matched.status !== 'active') return null;
  return toPublicAdmin(matched);
}

function getClientKey(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 8) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    entry.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function buildPublicMemberList(): PublicAdminRecord[] {
  const envCreds = getEnvAdminCredentials();
  const members = adminStore.map(toPublicAdmin);
  for (const gAdmin of activeGoogleAdmins.values()) {
    if (!members.some((m) => m.email.toLowerCase() === gAdmin.email.toLowerCase())) {
      members.unshift(gAdmin);
    }
  }
  if (envCreds) {
    members.unshift({
      id: 'adm-env-root',
      name: 'System Invest Super Admin',
      username: envCreds.username,
      email: `${envCreds.username}@systeminvest.com`,
      role: 'Super Admin',
      status: 'active',
      phone: '',
      createdAt: new Date().toISOString().split('T')[0],
      lastActive: 'Active Now',
    });
  }
  return members;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Security headers (do not set X-Frame-Options because preview runs inside an iframe)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Check admin configuration & session status
  app.get('/api/admin/status', (req, res) => {
    const envCreds = getEnvAdminCredentials();
    const googleEmails = getAuthorizedGoogleEmails();
    const needsSetup = !envCreds && adminStore.length === 0 && googleEmails.length === 0;
    const currentAdmin = resolveAuthenticatedAdmin(req);

    res.json({
      authenticated: Boolean(currentAdmin),
      needsSetup,
      envConfigured: Boolean(envCreds),
      googleAuthEnabled: googleEmails.length > 0,
      admin: currentAdmin,
    });
  });

  // 1-Click Server-Verified Google Admin Sign-In
  app.post('/api/admin/google-login', async (req, res) => {
    const clientKey = getClientKey(req);
    const limitState = checkRateLimit(clientKey);
    if (!limitState.allowed) {
      return res.status(429).json({
        error: `Too many failed login attempts. Try again in ${limitState.retryAfterSec} seconds.`,
      });
    }

    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    if (!idToken) {
      return res.status(400).json({ error: 'Google sign-in token is required.' });
    }

    try {
      const verified = await verifyFirebaseIdToken(idToken);
      if (!verified) {
        recordFailedAttempt(clientKey);
        return res.status(401).json({ error: 'Invalid or expired Google sign-in token.' });
      }

      const emailLower = verified.email.toLowerCase();
      const isAllowedOwner = getAuthorizedGoogleEmails().includes(emailLower);

      if (isAllowedOwner) {
        clearFailedAttempts(clientKey);
        const ownerRecord: PublicAdminRecord = {
          id: 'adm-google-owner',
          name: verified.name || 'System Invest Super Admin',
          username: emailLower.split('@')[0] || 'owner',
          email: emailLower,
          role: 'Super Admin',
          status: 'active',
          phone: '',
          createdAt: new Date().toISOString().split('T')[0],
          lastActive: 'Active Now',
        };
        activeGoogleAdmins.set(emailLower, ownerRecord);
        const token = signSessionToken(ownerRecord.id, emailLower, ownerRecord.role);
        return res.json({
          token,
          admin: ownerRecord,
          members: buildPublicMemberList(),
        });
      }

      const matchedStaff = adminStore.find((m) => m.email.toLowerCase() === emailLower);
      if (matchedStaff) {
        if (matchedStaff.status === 'suspended') {
          return res.status(403).json({ error: 'This admin account has been suspended.' });
        }
        clearFailedAttempts(clientKey);
        matchedStaff.lastActive = 'Active Now';
        const token = signSessionToken(matchedStaff.id, matchedStaff.username, matchedStaff.role);
        return res.json({
          token,
          admin: toPublicAdmin(matchedStaff),
          members: buildPublicMemberList(),
        });
      }

      recordFailedAttempt(clientKey);
      return res.status(403).json({
        error: 'This Google account is not authorized to access the admin panel.',
      });
    } catch {
      return res.status(502).json({
        error: 'Unable to verify Google authentication token right now. Please try again.',
      });
    }
  });

  // One-time First-Run Super Admin Setup (locked once claimed or when env credentials exist)
  app.post('/api/admin/setup', (req, res) => {
    const envCreds = getEnvAdminCredentials();
    if (envCreds || adminStore.length > 0) {
      return res.status(403).json({
        error: 'Initial administrator setup is already locked. Please sign in.',
      });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim().toLowerCase() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!name || name.length > 80) {
      return res.status(400).json({ error: 'Please enter a valid full name.' });
    }
    if (!/^[a-z0-9_.-]{3,32}$/.test(rawUsername)) {
      return res.status(400).json({
        error: 'Username must be 3-32 characters using letters, numbers, dots, hyphens, or underscores.',
      });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 128) {
      return res.status(400).json({ error: 'Please enter a valid administrator email.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Admin password must be between 8 and 128 characters.' });
    }

    const { salt, hash } = hashServerPassword(password);
    const rootAdmin: ServerAdminRecord = {
      id: 'adm-1',
      name,
      username: rawUsername,
      email,
      role: 'Super Admin',
      status: 'active',
      phone: '',
      createdAt: new Date().toISOString().split('T')[0],
      lastActive: 'Active Now',
      passwordSalt: salt,
      passwordHash: hash,
    };

    adminStore.push(rootAdmin);
    const token = signSessionToken(rootAdmin.id, rootAdmin.username, rootAdmin.role);

    return res.status(201).json({
      token,
      admin: toPublicAdmin(rootAdmin),
      members: buildPublicMemberList(),
    });
  });

  // Server-verified Admin Sign In
  app.post('/api/admin/login', (req, res) => {
    const clientKey = getClientKey(req);
    const limitState = checkRateLimit(clientKey);
    if (!limitState.allowed) {
      return res.status(429).json({
        error: `Too many failed login attempts. Try again in ${limitState.retryAfterSec} seconds.`,
      });
    }

    const credential =
      typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

    if (!credential || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    // 1. Environment-configured root credentials always take precedence when set
    const envCreds = getEnvAdminCredentials();
    if (
      envCreds &&
      (constantTimeCompare(credential.toLowerCase(), envCreds.username.toLowerCase()) ||
        constantTimeCompare(credential.toLowerCase(), `${envCreds.username.toLowerCase()}@systeminvest.com`)) &&
      constantTimeCompare(password, envCreds.password)
    ) {
      clearFailedAttempts(clientKey);
      const envAdmin: PublicAdminRecord = {
        id: 'adm-env-root',
        name: 'System Invest Super Admin',
        username: envCreds.username,
        email: `${envCreds.username}@systeminvest.com`,
        role: 'Super Admin',
        status: 'active',
        phone: '',
        createdAt: new Date().toISOString().split('T')[0],
        lastActive: 'Active Now',
      };
      const token = signSessionToken(envAdmin.id, envAdmin.username, envAdmin.role);
      return res.json({ token, admin: envAdmin, members: buildPublicMemberList() });
    }

    // 2. Check server-stored hashed admin accounts
    const normalizedCredential = credential.toLowerCase();
    const matched = adminStore.find(
      (m) =>
        m.username.toLowerCase() === normalizedCredential ||
        m.email.toLowerCase() === normalizedCredential
    );

    if (matched && verifyServerPassword(password, matched.passwordSalt, matched.passwordHash)) {
      if (matched.status === 'suspended') {
        return res.status(403).json({ error: 'This admin account has been suspended.' });
      }
      clearFailedAttempts(clientKey);
      matched.lastActive = 'Active Now';
      const token = signSessionToken(matched.id, matched.username, matched.role);
      return res.json({
        token,
        admin: toPublicAdmin(matched),
        members: buildPublicMemberList(),
      });
    }

    recordFailedAttempt(clientKey);
    return res.status(401).json({ error: 'Invalid admin credentials. Access denied.' });
  });

  app.post('/api/admin/logout', (_req, res) => {
    res.json({ success: true });
  });

  // Protected Admin Members Routes
  app.get('/api/admin/members', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    return res.json({ members: buildPublicMemberList() });
  });

  app.post('/api/admin/members', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (admin.role !== 'Super Admin') {
      return res.status(403).json({ error: 'Only Super Admin can create new admin accounts.' });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const username =
      typeof req.body?.username === 'string'
        ? req.body.username.trim().toLowerCase().replace(/\s+/g, '')
        : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const role = req.body?.role as ServerAdminRecord['role'];
    const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim().slice(0, 32) : '';

    if (!name || name.length > 80) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
      return res.status(400).json({ error: 'Valid username (3-32 chars) is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Valid work email is required.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Staff password must be at least 8 characters long.' });
    }
    if (!ALLOWED_ROLES.has(role)) {
      return res.status(400).json({ error: 'Invalid admin role specified.' });
    }

    const duplicate = adminStore.some(
      (m) => m.username.toLowerCase() === username || m.email.toLowerCase() === email
    );
    if (duplicate) {
      return res.status(409).json({ error: 'An admin account with that username or email already exists.' });
    }

    const { salt, hash } = hashServerPassword(password);
    const created: ServerAdminRecord = {
      id: `adm-${Date.now()}`,
      name,
      username,
      email,
      role,
      status: 'active',
      phone,
      createdAt: new Date().toISOString().split('T')[0],
      lastActive: 'Just now',
      passwordSalt: salt,
      passwordHash: hash,
    };

    adminStore.unshift(created);
    return res.status(201).json({
      member: toPublicAdmin(created),
      members: buildPublicMemberList(),
    });
  });

  app.patch('/api/admin/members/:id/toggle', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (admin.role !== 'Super Admin') {
      return res.status(403).json({ error: 'Only Super Admin can change admin account status.' });
    }

    const targetId = String(req.params.id || '');
    if (
      targetId === 'adm-env-root' ||
      targetId === 'adm-google-owner' ||
      targetId === admin.id
    ) {
      return res.status(400).json({ error: 'Cannot suspend the active root administrator.' });
    }

    const target = adminStore.find((m) => m.id === targetId);
    if (!target) {
      return res.status(404).json({ error: 'Admin member not found.' });
    }
    if (target.role === 'Super Admin') {
      return res.status(400).json({ error: 'Super Admin accounts cannot be suspended.' });
    }

    target.status = target.status === 'active' ? 'suspended' : 'active';
    return res.json({ members: buildPublicMemberList() });
  });

  app.delete('/api/admin/members/:id', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (admin.role !== 'Super Admin') {
      return res.status(403).json({ error: 'Only Super Admin can remove admin accounts.' });
    }

    const targetId = String(req.params.id || '');
    const index = adminStore.findIndex((m) => m.id === targetId);
    if (index === -1) {
      return res.status(404).json({ error: 'Admin member not found.' });
    }
    if (adminStore[index].role === 'Super Admin' || adminStore[index].id === admin.id) {
      return res.status(400).json({ error: 'Root Super Admin accounts cannot be deleted.' });
    }

    adminStore.splice(index, 1);
    return res.json({ members: buildPublicMemberList() });
  });

  // Vite middleware for development or static file serving for production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
