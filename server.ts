import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

interface FirebaseAppletConfig {
  projectId: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseAppletConfig(): FirebaseAppletConfig {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw);
    return {
      projectId: typeof parsed.projectId === 'string' ? parsed.projectId : '',
      firestoreDatabaseId:
        typeof parsed.firestoreDatabaseId === 'string' ? parsed.firestoreDatabaseId : '(default)',
    };
  } catch {
    return { projectId: '', firestoreDatabaseId: '(default)' };
  }
}

const FIREBASE_CONFIG = loadFirebaseAppletConfig();
const ROOT_OWNER_EMAIL = 'kinginthenorth952@gmail.com';
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cachedGoogleCerts: { certs: Record<string, string>; expiresAt: number } | null = null;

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
const TRUSTED_DEVICE_COOKIE = 'admin_trusted_device';
const TRUSTED_DEVICE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// Persistent server-side admin store (salted scrypt hashes only — zero plaintext passwords)
const ADMIN_DATA_DIR = path.join(process.cwd(), '.data');
const ADMIN_STORE_FILE = path.join(ADMIN_DATA_DIR, 'admin-accounts.json');
const adminStore: ServerAdminRecord[] = [];
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function loadAdminStoreFromDisk(): void {
  try {
    if (!fs.existsSync(ADMIN_STORE_FILE)) return;
    const raw = fs.readFileSync(ADMIN_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      if (
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.username === 'string' &&
        typeof item.email === 'string' &&
        ALLOWED_ROLES.has(item.role)
      ) {
        adminStore.push({
          id: item.id,
          name: item.name,
          username: item.username,
          email: item.email.toLowerCase(),
          role: item.role,
          status: item.status === 'suspended' ? 'suspended' : 'active',
          phone: typeof item.phone === 'string' ? item.phone : '',
          createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString().split('T')[0],
          lastActive: typeof item.lastActive === 'string' ? item.lastActive : 'Saved',
          passwordSalt: typeof item.passwordSalt === 'string' ? item.passwordSalt : '',
          passwordHash: typeof item.passwordHash === 'string' ? item.passwordHash : '',
        });
      }
    }
  } catch {
    // Start with empty store if unreadable
  }
}

function saveAdminStoreToDisk(): void {
  try {
    if (!fs.existsSync(ADMIN_DATA_DIR)) {
      fs.mkdirSync(ADMIN_DATA_DIR, { recursive: true, mode: 0o700 });
    }
    const tmpFile = `${ADMIN_STORE_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(adminStore, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpFile, ADMIN_STORE_FILE);
  } catch {
    // Non-fatal in read-only runtimes
  }
}

loadAdminStoreFromDisk();

function hashServerPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyServerPassword(password: string, salt: string, expectedHash: string): boolean {
  if (!password || !salt || !expectedHash) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length === 0 || derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedGoogleCerts && now < cachedGoogleCerts.expiresAt) {
    return cachedGoogleCerts.certs;
  }

  const resp = await fetch(FIREBASE_CERTS_URL);
  if (!resp.ok) {
    throw new Error('Unable to fetch Google token verification certificates.');
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
  cachedGoogleCerts = {
    certs,
    expiresAt: now + Math.max(60 * 1000, maxAgeMs),
  };
  return certs;
}

interface VerifiedFirebaseIdentity {
  uid: string;
  email: string;
  name: string;
}

async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseIdentity | null> {
  if (!idToken || typeof idToken !== 'string' || !FIREBASE_CONFIG.projectId) return null;
  const parts = idToken.split('.');
  if (parts.length !== 3) return null;
  const [encodedHeader, encodedPayload, encodedSig] = parts;
  if (!encodedHeader || !encodedPayload || !encodedSig) return null;

  try {
    const header = JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8'));
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));

    if (!header || header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid) {
      return null;
    }

    const expectedIssuer = `https://securetoken.google.com/${FIREBASE_CONFIG.projectId}`;
    const nowSec = Math.floor(Date.now() / 1000);
    if (
      !payload ||
      payload.aud !== FIREBASE_CONFIG.projectId ||
      payload.iss !== expectedIssuer ||
      typeof payload.sub !== 'string' ||
      payload.sub.length === 0 ||
      payload.sub.length > 128 ||
      typeof payload.exp !== 'number' ||
      payload.exp <= nowSec ||
      typeof payload.iat !== 'number' ||
      payload.iat > nowSec + 300 ||
      payload.email_verified !== true ||
      typeof payload.email !== 'string' ||
      !payload.email
    ) {
      return null;
    }

    const certs = await getGooglePublicCerts();
    const certPem = certs[header.kid];
    if (!certPem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${encodedHeader}.${encodedPayload}`);
    verifier.end();
    const isValid = verifier.verify(certPem, Buffer.from(encodedSig, 'base64url'));
    if (!isValid) return null;

    return {
      uid: payload.sub,
      email: payload.email.trim().toLowerCase(),
      name: typeof payload.name === 'string' && payload.name.trim() ? payload.name.trim().slice(0, 80) : '',
    };
  } catch {
    return null;
  }
}

async function fetchFirestoreAdminEmailRecord(
  email: string,
  idToken: string
): Promise<{
  adminId: string;
  name: string;
  username: string;
  email: string;
  role: ServerAdminRecord['role'];
  status: 'active' | 'suspended';
} | null> {
  if (!FIREBASE_CONFIG.projectId || !email || !idToken) return null;
  const dbId = FIREBASE_CONFIG.firestoreDatabaseId || '(default)';
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_CONFIG.projectId
  )}/databases/${encodeURIComponent(dbId)}/documents/admin_emails/${encodeURIComponent(
    email.trim().toLowerCase()
  )}`;

  try {
    const resp = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      fields?: Record<string, { stringValue?: string }>;
    };
    const fields = data?.fields;
    if (!fields) return null;

    const role = (fields.role?.stringValue || '') as ServerAdminRecord['role'];
    const status = fields.status?.stringValue === 'suspended' ? 'suspended' : 'active';
    const adminId = fields.adminId?.stringValue || '';
    const name = fields.name?.stringValue || '';
    const username = fields.username?.stringValue || '';
    const docEmail = (fields.email?.stringValue || email).toLowerCase();

    if (!ALLOWED_ROLES.has(role) || !adminId) return null;
    return { adminId, name, username, email: docEmail, role, status };
  } catch {
    return null;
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

function signSessionToken(
  adminId: string,
  username: string,
  role: string,
  ttlMs: number = SESSION_TTL_MS,
  tokenType: 'session' | 'trusted' = 'session'
): string {
  const payload = {
    sub: adminId,
    usr: username,
    role,
    typ: tokenType,
    iat: Date.now(),
    exp: Date.now() + ttlMs,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifySessionToken(
  token: string,
  expectedType: 'session' | 'trusted' = 'session'
): { sub: string; usr: string; role: string; typ: string; exp: number } | null {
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
    if (parsed.typ !== expectedType) return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader?: string): Record<string, string> {
  const cookies: Record<string, string> = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawVal = part.slice(eqIndex + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

function setTrustedDeviceCookie(res: express.Response, admin: PublicAdminRecord): void {
  const token = signSessionToken(
    admin.id,
    admin.username,
    admin.role,
    TRUSTED_DEVICE_TTL_MS,
    'trusted'
  );
  const maxAgeSec = Math.floor(TRUSTED_DEVICE_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${TRUSTED_DEVICE_COOKIE}=${encodeURIComponent(token)}; Path=/api/admin; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearTrustedDeviceCookie(res: express.Response): void {
  res.setHeader(
    'Set-Cookie',
    `${TRUSTED_DEVICE_COOKIE}=; Path=/api/admin; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function isSameOriginAdminMutation(req: express.Request): boolean {
  const xRequestedWith = req.headers['x-requested-with'];
  if (xRequestedWith !== 'XMLHttpRequest') return false;

  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.trim()) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const forwardedHost = req.headers['x-forwarded-host'];
      const hostHeader =
        typeof forwardedHost === 'string' && forwardedHost.trim()
          ? forwardedHost.split(',')[0].trim().toLowerCase()
          : (req.headers.host || '').toLowerCase();
      if (!hostHeader || originHost !== hostHeader) {
        return false;
      }
    } catch {
      return false;
    }
  }
  return true;
}

function extractBearerToken(req: express.Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

function resolveAdminFromClaims(claims: { sub: string; usr: string; role?: string }): PublicAdminRecord | null {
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

  const matched = adminStore.find((m) => m.id === claims.sub);
  if (matched) {
    if (matched.status !== 'active') return null;
    return toPublicAdmin(matched);
  }

  if (claims.sub === 'adm-owner-root') {
    return {
      id: 'adm-owner-root',
      name: 'Platform Owner',
      username: claims.usr || 'owner_admin',
      email: ROOT_OWNER_EMAIL,
      role: 'Super Admin',
      status: 'active',
      phone: '',
      createdAt: new Date().toISOString().split('T')[0],
      lastActive: 'Active Now',
    };
  }

  return null;
}

function resolveAuthenticatedAdmin(req: express.Request): PublicAdminRecord | null {
  const token = extractBearerToken(req);
  if (!token) return null;
  const claims = verifySessionToken(token, 'session');
  if (!claims) return null;
  return resolveAdminFromClaims(claims);
}

function resolveTrustedDeviceAdmin(req: express.Request): PublicAdminRecord | null {
  const cookies = parseCookies(req.headers.cookie);
  const rawToken = cookies[TRUSTED_DEVICE_COOKIE];
  if (!rawToken) return null;
  const claims = verifySessionToken(rawToken, 'trusted');
  if (!claims) return null;
  return resolveAdminFromClaims(claims);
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
    const needsSetup = !envCreds && adminStore.length === 0;
    const currentAdmin = resolveAuthenticatedAdmin(req);
    const trustedAdmin = resolveTrustedDeviceAdmin(req);

    res.json({
      authenticated: Boolean(currentAdmin),
      needsSetup,
      envConfigured: Boolean(envCreds),
      trustedDevice: trustedAdmin
        ? { name: trustedAdmin.name, role: trustedAdmin.role }
        : null,
      admin: currentAdmin,
    });
  });

  // 1-Click Trusted Device Sign-In (requires verified HttpOnly signed cookie + same-origin check)
  app.post('/api/admin/trusted-login', (req, res) => {
    if (!isSameOriginAdminMutation(req)) {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }

    const clientKey = getClientKey(req);
    const limitState = checkRateLimit(clientKey);
    if (!limitState.allowed) {
      return res.status(429).json({
        error: `Too many login attempts. Try again in ${limitState.retryAfterSec} seconds.`,
      });
    }

    const trustedAdmin = resolveTrustedDeviceAdmin(req);
    if (!trustedAdmin) {
      clearTrustedDeviceCookie(res);
      recordFailedAttempt(clientKey);
      return res.status(401).json({
        error: 'Trusted browser session expired or missing. Please sign in with credentials.',
      });
    }

    clearFailedAttempts(clientKey);
    setTrustedDeviceCookie(res, trustedAdmin);
    const token = signSessionToken(trustedAdmin.id, trustedAdmin.username, trustedAdmin.role);
    return res.json({
      token,
      admin: trustedAdmin,
      members: buildPublicMemberList(),
    });
  });

  app.post('/api/admin/forget-device', (req, res) => {
    if (!isSameOriginAdminMutation(req)) {
      return res.status(403).json({ error: 'Invalid request origin.' });
    }
    clearTrustedDeviceCookie(res);
    return res.json({ success: true });
  });

  // One-time First-Run Super Admin Bootstrap (locked once claimed or when env credentials exist)
  app.post('/api/admin/setup', (req, res) => {
    const envCreds = getEnvAdminCredentials();
    if (envCreds || adminStore.length > 0) {
      return res.status(403).json({
        error: 'Initial administrator setup is already locked. Please sign in.',
      });
    }

    const rememberDevice = req.body?.rememberDevice !== false;
    const rawAccounts = Array.isArray(req.body?.accounts) ? req.body.accounts : null;

    if (rawAccounts) {
      if (rawAccounts.length === 0 || rawAccounts.length > 5) {
        return res.status(400).json({ error: 'Provide between 1 and 5 initial administrator accounts.' });
      }
      const seenUsernames = new Set<string>();
      const seenEmails = new Set<string>();
      const seenPasswords = new Set<string>();
      const prepared: ServerAdminRecord[] = [];
      let hasSuperAdmin = false;

      for (let i = 0; i < rawAccounts.length; i++) {
        const entry = rawAccounts[i] || {};
        const name = typeof entry.name === 'string' ? entry.name.trim() : '';
        const username =
          typeof entry.username === 'string'
            ? entry.username.trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, '')
            : '';
        const email = typeof entry.email === 'string' ? entry.email.trim().toLowerCase() : '';
        const password = typeof entry.password === 'string' ? entry.password.trim() : '';
        const role = (ALLOWED_ROLES.has(entry.role) ? entry.role : i === 0 ? 'Super Admin' : 'Operations Lead') as ServerAdminRecord['role'];

        if (!name || name.length > 80) {
          return res.status(400).json({ error: `Account #${i + 1}: Valid full name is required.` });
        }
        if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
          return res.status(400).json({ error: `Account #${i + 1}: Username must be 3-32 valid characters.` });
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 128) {
          return res.status(400).json({ error: `Account #${i + 1}: Valid email is required.` });
        }
        if (password.length < 8 || password.length > 128) {
          return res.status(400).json({ error: `Account #${i + 1}: Password must be 8-128 characters.` });
        }
        if (seenUsernames.has(username) || seenEmails.has(email)) {
          return res.status(400).json({ error: 'Each admin account must have a unique username and email.' });
        }
        if (seenPasswords.has(password)) {
          return res.status(400).json({ error: 'Each admin account must have a unique password.' });
        }

        seenUsernames.add(username);
        seenEmails.add(email);
        seenPasswords.add(password);
        if (role === 'Super Admin') hasSuperAdmin = true;

        const { salt, hash } = hashServerPassword(password);
        prepared.push({
          id: `adm-${Date.now()}-${i + 1}`,
          name,
          username,
          email,
          role,
          status: 'active',
          phone: typeof entry.phone === 'string' ? entry.phone.trim().slice(0, 32) : '',
          createdAt: new Date().toISOString().split('T')[0],
          lastActive: i === 0 ? 'Active Now' : 'Provisioned',
          passwordSalt: salt,
          passwordHash: hash,
        });
      }

      if (!hasSuperAdmin) {
        return res.status(400).json({ error: 'At least one account must hold the Super Admin role.' });
      }

      adminStore.push(...prepared);
      saveAdminStoreToDisk();
      const primary = prepared.find((a) => a.role === 'Super Admin') || prepared[0];
      const publicAdmin = toPublicAdmin(primary);
      if (rememberDevice) {
        setTrustedDeviceCookie(res, publicAdmin);
      }
      const token = signSessionToken(primary.id, primary.username, primary.role);
      return res.status(201).json({
        token,
        admin: publicAdmin,
        members: buildPublicMemberList(),
      });
    }

    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const rawUsername =
      typeof req.body?.username === 'string'
        ? req.body.username.trim().toLowerCase().replace(/^@/, '')
        : '';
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
    saveAdminStoreToDisk();
    const publicAdmin = toPublicAdmin(rootAdmin);
    if (rememberDevice) {
      setTrustedDeviceCookie(res, publicAdmin);
    }
    const token = signSessionToken(rootAdmin.id, rootAdmin.username, rootAdmin.role);

    return res.status(201).json({
      token,
      admin: publicAdmin,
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

    const rawCredential =
      typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
    const credential = rawCredential.replace(/^@/, '');
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const rememberDevice = req.body?.rememberDevice !== false;

    if (!credential || !password) {
      return res.status(400).json({ error: 'Username/email and password are required.' });
    }

    // 1. Environment-configured root credentials always take precedence when set
    const envCreds = getEnvAdminCredentials();
    const normalizedEnvUser = envCreds ? envCreds.username.replace(/^@/, '').toLowerCase() : '';
    if (
      envCreds &&
      (constantTimeCompare(credential.toLowerCase(), normalizedEnvUser) ||
        constantTimeCompare(credential.toLowerCase(), `${normalizedEnvUser}@systeminvest.com`)) &&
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
      if (rememberDevice) {
        setTrustedDeviceCookie(res, envAdmin);
      }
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
      const publicAdmin = toPublicAdmin(matched);
      if (rememberDevice) {
        setTrustedDeviceCookie(res, publicAdmin);
      }
      const token = signSessionToken(matched.id, matched.username, matched.role);
      return res.json({
        token,
        admin: publicAdmin,
        members: buildPublicMemberList(),
      });
    }

    recordFailedAttempt(clientKey);
    return res.status(401).json({ error: 'Invalid admin credentials. Access denied.' });
  });

  // Verified Firebase Google Admin Sign-In (owner email or active database-registered admin email)
  app.post('/api/admin/firebase-login', async (req, res) => {
    const clientKey = getClientKey(req);
    const limitState = checkRateLimit(clientKey);
    if (!limitState.allowed) {
      return res.status(429).json({
        error: `Too many login attempts. Try again in ${limitState.retryAfterSec} seconds.`,
      });
    }

    const idToken = typeof req.body?.idToken === 'string' ? req.body.idToken.trim() : '';
    const rememberDevice = req.body?.rememberDevice !== false;
    if (!idToken) {
      return res.status(400).json({ error: 'Verified sign-in token is required.' });
    }

    const identity = await verifyFirebaseIdToken(idToken);
    if (!identity) {
      recordFailedAttempt(clientKey);
      return res.status(401).json({ error: 'Invalid or expired Google sign-in token.' });
    }

    let adminRecord = adminStore.find((m) => m.email.toLowerCase() === identity.email);

    if (identity.email === ROOT_OWNER_EMAIL) {
      if (!adminRecord) {
        adminRecord = {
          id: 'adm-owner-root',
          name: identity.name || 'Platform Owner',
          username: 'owner_admin',
          email: ROOT_OWNER_EMAIL,
          role: 'Super Admin',
          status: 'active',
          phone: '',
          createdAt: new Date().toISOString().split('T')[0],
          lastActive: 'Active Now',
          passwordSalt: '',
          passwordHash: '',
        };
        adminStore.unshift(adminRecord);
      } else {
        adminRecord.status = 'active';
        adminRecord.role = 'Super Admin';
        adminRecord.lastActive = 'Active Now';
      }
      saveAdminStoreToDisk();
    } else {
      const firestoreAdmin = await fetchFirestoreAdminEmailRecord(identity.email, idToken);
      if (firestoreAdmin) {
        if (firestoreAdmin.status === 'suspended') {
          return res.status(403).json({ error: 'This admin account has been suspended.' });
        }
        if (!adminRecord) {
          adminRecord = {
            id: firestoreAdmin.adminId,
            name: firestoreAdmin.name || identity.name || firestoreAdmin.username,
            username: firestoreAdmin.username,
            email: firestoreAdmin.email,
            role: firestoreAdmin.role,
            status: firestoreAdmin.status,
            phone: '',
            createdAt: new Date().toISOString().split('T')[0],
            lastActive: 'Active Now',
            passwordSalt: '',
            passwordHash: '',
          };
          adminStore.push(adminRecord);
        } else {
          adminRecord.role = firestoreAdmin.role;
          adminRecord.status = firestoreAdmin.status;
          adminRecord.lastActive = 'Active Now';
        }
        saveAdminStoreToDisk();
      } else if (!adminRecord) {
        recordFailedAttempt(clientKey);
        return res.status(403).json({
          error: `Access denied. ${identity.email} is not registered as an administrator.`,
        });
      } else if (adminRecord.status === 'suspended') {
        return res.status(403).json({ error: 'This admin account has been suspended.' });
      } else {
        adminRecord.lastActive = 'Active Now';
        saveAdminStoreToDisk();
      }
    }

    clearFailedAttempts(clientKey);
    const publicAdmin = toPublicAdmin(adminRecord);
    if (rememberDevice) {
      setTrustedDeviceCookie(res, publicAdmin);
    }
    const token = signSessionToken(publicAdmin.id, publicAdmin.username, publicAdmin.role);
    return res.json({
      token,
      admin: publicAdmin,
      members: buildPublicMemberList(),
    });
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
        ? req.body.username.trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, '')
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
    if (password && (password.length < 8 || password.length > 128)) {
      return res.status(400).json({ error: 'Staff password must be between 8 and 128 characters.' });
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

    const creds = password ? hashServerPassword(password) : { salt: '', hash: '' };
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
      passwordSalt: creds.salt,
      passwordHash: creds.hash,
    };

    adminStore.unshift(created);
    saveAdminStoreToDisk();
    return res.status(201).json({
      member: toPublicAdmin(created),
      members: buildPublicMemberList(),
    });
  });

  // Batch create multiple admin accounts with unique passwords each (Super Admin only)
  app.post('/api/admin/members/batch', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (admin.role !== 'Super Admin') {
      return res.status(403).json({ error: 'Only Super Admin can batch-create admin accounts.' });
    }

    const rawAccounts = Array.isArray(req.body?.accounts) ? req.body.accounts : [];
    if (rawAccounts.length === 0 || rawAccounts.length > 10) {
      return res.status(400).json({ error: 'Provide between 1 and 10 admin accounts.' });
    }

    const batchUsernames = new Set<string>();
    const batchEmails = new Set<string>();
    const batchPasswords = new Set<string>();
    const prepared: ServerAdminRecord[] = [];
    const baseTime = Date.now();

    for (let i = 0; i < rawAccounts.length; i++) {
      const entry = rawAccounts[i] || {};
      const name = typeof entry.name === 'string' ? entry.name.trim() : '';
      const username =
        typeof entry.username === 'string'
          ? entry.username.trim().toLowerCase().replace(/^@/, '').replace(/\s+/g, '')
          : '';
      const email = typeof entry.email === 'string' ? entry.email.trim().toLowerCase() : '';
      const password = typeof entry.password === 'string' ? entry.password.trim() : '';
      const role = entry.role as ServerAdminRecord['role'];
      const phone = typeof entry.phone === 'string' ? entry.phone.trim().slice(0, 32) : '';

      if (!name || name.length > 80) {
        return res.status(400).json({ error: `Account #${i + 1}: Full name is required.` });
      }
      if (!/^[a-z0-9_.-]{3,32}$/.test(username)) {
        return res.status(400).json({ error: `Account #${i + 1}: Username must be 3-32 valid characters.` });
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 128) {
        return res.status(400).json({ error: `Account #${i + 1}: Valid email is required.` });
      }
      if (password.length < 8 || password.length > 128) {
        return res.status(400).json({ error: `Account #${i + 1}: Unique password (8-128 chars) is required.` });
      }
      if (!ALLOWED_ROLES.has(role)) {
        return res.status(400).json({ error: `Account #${i + 1}: Invalid admin role specified.` });
      }
      if (batchUsernames.has(username) || batchEmails.has(email)) {
        return res.status(400).json({ error: 'Each account in the batch must have a unique username and email.' });
      }
      if (batchPasswords.has(password)) {
        return res.status(400).json({ error: 'Every admin account must have its own unique password.' });
      }

      const duplicate = adminStore.some(
        (m) => m.username.toLowerCase() === username || m.email.toLowerCase() === email
      );
      if (duplicate) {
        return res.status(409).json({
          error: `An admin account with username "@${username}" or email "${email}" already exists.`,
        });
      }

      batchUsernames.add(username);
      batchEmails.add(email);
      batchPasswords.add(password);

      const creds = hashServerPassword(password);
      prepared.push({
        id: `adm-${baseTime}-${i + 1}`,
        name,
        username,
        email,
        role,
        status: 'active',
        phone,
        createdAt: new Date().toISOString().split('T')[0],
        lastActive: 'Provisioned',
        passwordSalt: creds.salt,
        passwordHash: creds.hash,
      });
    }

    adminStore.unshift(...prepared);
    saveAdminStoreToDisk();
    return res.status(201).json({
      created: prepared.map(toPublicAdmin),
      members: buildPublicMemberList(),
    });
  });

  // Sync Firestore-stored admin_accounts into server session directory (never sends passwords)
  app.post('/api/admin/members/sync', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }

    const incoming = Array.isArray(req.body?.members) ? req.body.members : [];
    for (const item of incoming.slice(0, 100)) {
      if (!item || typeof item !== 'object') continue;
      const id = typeof item.id === 'string' ? item.id.trim() : '';
      const name = typeof item.name === 'string' ? item.name.trim().slice(0, 80) : '';
      const username =
        typeof item.username === 'string' ? item.username.trim().toLowerCase().slice(0, 32) : '';
      const email = typeof item.email === 'string' ? item.email.trim().toLowerCase().slice(0, 128) : '';
      const role = item.role as ServerAdminRecord['role'];
      const status = item.status === 'suspended' ? 'suspended' : 'active';
      const phone = typeof item.phone === 'string' ? item.phone.trim().slice(0, 32) : '';
      const createdAt =
        typeof item.createdAt === 'string'
          ? item.createdAt.slice(0, 64)
          : new Date().toISOString().split('T')[0];
      const lastActive =
        typeof item.lastActive === 'string' ? item.lastActive.slice(0, 64) : 'Synced';

      if (!id || id === 'adm-env-root' || !name || !username || !email || !ALLOWED_ROLES.has(role)) {
        continue;
      }

      const existingIdx = adminStore.findIndex(
        (m) => m.id === id || m.email.toLowerCase() === email
      );
      if (existingIdx >= 0) {
        const existing = adminStore[existingIdx];
        adminStore[existingIdx] = {
          ...existing,
          name,
          username,
          email,
          role: existing.id === 'adm-owner-root' ? 'Super Admin' : role,
          status: existing.id === 'adm-owner-root' ? 'active' : status,
          phone,
          createdAt,
        };
      } else {
        adminStore.push({
          id,
          name,
          username,
          email,
          role,
          status,
          phone,
          createdAt,
          lastActive,
          passwordSalt: '',
          passwordHash: '',
        });
      }
    }

    saveAdminStoreToDisk();
    return res.json({ members: buildPublicMemberList() });
  });

  // Set or reset password for an admin member (Super Admin only)
  app.patch('/api/admin/members/:id/password', (req, res) => {
    const admin = resolveAuthenticatedAdmin(req);
    if (!admin) {
      return res.status(401).json({ error: 'Admin authentication required.' });
    }
    if (admin.role !== 'Super Admin') {
      return res.status(403).json({ error: 'Only Super Admin can update admin passwords.' });
    }

    const targetId = String(req.params.id || '');
    if (targetId === 'adm-env-root') {
      return res.status(400).json({ error: 'Root environment credentials are managed in Secrets.' });
    }

    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    const target = adminStore.find((m) => m.id === targetId);
    if (!target) {
      return res.status(404).json({ error: 'Admin member not found.' });
    }

    const { salt, hash } = hashServerPassword(password);
    target.passwordSalt = salt;
    target.passwordHash = hash;
    saveAdminStoreToDisk();
    return res.json({ success: true });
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
    if (targetId === 'adm-env-root' || targetId === 'adm-owner-root' || targetId === admin.id) {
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
    saveAdminStoreToDisk();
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
    if (
      adminStore[index].role === 'Super Admin' ||
      adminStore[index].id === admin.id ||
      adminStore[index].id === 'adm-owner-root'
    ) {
      return res.status(400).json({ error: 'Root Super Admin accounts cannot be deleted.' });
    }

    adminStore.splice(index, 1);
    saveAdminStoreToDisk();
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
