import express from 'express';
import crypto from 'crypto';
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
const TRUSTED_DEVICE_COOKIE = 'admin_trusted_device';
const TRUSTED_DEVICE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

// In-memory admin store (never persisted as plaintext files on disk)
const adminStore: ServerAdminRecord[] = [];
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

function resolveAdminFromClaims(claims: { sub: string; usr: string }): PublicAdminRecord | null {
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
  if (!matched || matched.status !== 'active') return null;
  return toPublicAdmin(matched);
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
    const rememberDevice = req.body?.rememberDevice !== false;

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

    const credential =
      typeof req.body?.credential === 'string' ? req.body.credential.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const rememberDevice = req.body?.rememberDevice !== false;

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
    if (targetId === 'adm-env-root' || targetId === admin.id) {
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
