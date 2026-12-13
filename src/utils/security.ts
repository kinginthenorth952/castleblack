import { AdminMember, User } from '../types';

const PBKDF2_PREFIX = 'pbkdf2$';
const PBKDF2_ITERATIONS = 100000;

function toBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function constantTimeEqual(a: string, b: string): boolean {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const ca = i < a.length ? a.charCodeAt(i) : 0;
    const cb = i < b.length ? b.charCodeAt(i) : 0;
    diff |= ca ^ cb;
  }
  return diff === 0;
}

export function isHashedPassword(value?: string | null): boolean {
  return typeof value === 'string' && value.startsWith(PBKDF2_PREFIX);
}

export async function hashUserPassword(plain: string): Promise<string> {
  const trimmed = plain.trim();
  if (!trimmed) {
    throw new Error('Password cannot be empty.');
  }

  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Web Crypto API is required for secure password hashing.');
  }

  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);

  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(trimmed),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  const hashBytes = new Uint8Array(derivedBits);
  return `${PBKDF2_PREFIX}${toBase64(salt)}$${toBase64(hashBytes)}`;
}

export async function verifyUserPassword(
  plain: string,
  stored?: string | null
): Promise<boolean> {
  if (!plain || !stored) return false;
  const trimmedPlain = plain.trim();
  if (!trimmedPlain) return false;

  if (isHashedPassword(stored)) {
    const parts = stored.split('$');
    if (parts.length !== 3) return false;
    try {
      const salt = fromBase64(parts[1]);
      const expectedB64 = parts[2];
      const enc = new TextEncoder();
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        enc.encode(trimmedPlain),
        { name: 'PBKDF2' },
        false,
        ['deriveBits']
      );
      const derivedBits = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt,
          iterations: PBKDF2_ITERATIONS,
          hash: 'SHA-256',
        },
        keyMaterial,
        256
      );
      const actualB64 = toBase64(new Uint8Array(derivedBits));
      return constantTimeEqual(actualB64, expectedB64);
    } catch {
      return false;
    }
  }

  // Legacy plaintext compatibility: constant-time compare so existing accounts can be auto-migrated
  return constantTimeEqual(trimmedPlain, stored);
}

export function sanitizeUserForStorage(user: User): User {
  const { password: _removed, ...rest } = user;
  return rest as User;
}

export function sanitizeMemberForClient(member: AdminMember): AdminMember {
  const { password: _removed, ...rest } = member;
  return rest as AdminMember;
}

export function isSafeHttpUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidUsername(username: string): boolean {
  return /^[a-z0-9_.-]{3,32}$/.test(username);
}
