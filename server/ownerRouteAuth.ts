import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Request } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const ALLOWED_OWNER_EMAIL = 'simonmurdani@gmail.com';
const FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let cachedProjectId: string | null = null;
let cachedCerts: { certs: Record<string, string>; expiresAtMs: number } | null = null;

function loadFirebaseProjectId(): string {
  if (cachedProjectId) return cachedProjectId;
  try {
    const cfgPath = path.resolve(__dirname, '..', 'firebase-applet-config.json');
    const raw = fs.readFileSync(cfgPath, 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    cachedProjectId = String(parsed.projectId || '').trim();
  } catch {
    cachedProjectId = '';
  }
  return cachedProjectId;
}

function base64UrlDecodeToBuffer(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function fetchGoogleSecureTokenCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedCerts && cachedCerts.expiresAtMs > now) {
    return cachedCerts.certs;
  }

  const resp = await fetch(FIREBASE_CERTS_URL, {
    method: 'GET',
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    throw new Error(`Gagal memuat sertifikat publik Firebase (HTTP ${resp.status}).`);
  }
  const certs = (await resp.json()) as Record<string, string>;
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Math.max(60, Number(maxAgeMatch[1])) * 1000 : 3600_000;
  cachedCerts = { certs, expiresAtMs: now + ttlMs };
  return certs;
}

export interface VerifiedFirebaseOwnerToken {
  uid: string;
  email: string;
  emailVerified: boolean;
}

export async function verifyOwnerFirebaseIdToken(
  token: string
): Promise<VerifiedFirebaseOwnerToken> {
  const projectId = loadFirebaseProjectId();
  if (!projectId) {
    throw new Error('Konfigurasi projectId Firebase tidak ditemukan di server.');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Format token Firebase tidak valid.');
  }
  const [headerB64, payloadB64, signatureB64] = parts;

  const header = JSON.parse(base64UrlDecodeToBuffer(headerB64).toString('utf8')) as {
    alg?: string;
    kid?: string;
  };
  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Algoritma atau key ID token Firebase tidak valid.');
  }

  const certs = await fetchGoogleSecureTokenCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Kunci publik sertifikat Firebase tidak cocok.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signature = base64UrlDecodeToBuffer(signatureB64);
  if (!verifier.verify(certPem, signature)) {
    throw new Error('Tanda tangan token Firebase tidak sah.');
  }

  const payload = JSON.parse(base64UrlDecodeToBuffer(payloadB64).toString('utf8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  const nowSec = Math.floor(Date.now() / 1000);
  if (payload.aud !== projectId) {
    throw new Error('Audience token Firebase tidak cocok dengan proyek aplikasi.');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Issuer token Firebase tidak valid.');
  }
  if (!payload.sub || typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Token sesi Google sudah kedaluwarsa. Silakan muat ulang halaman.');
  }

  const email = String(payload.email || '').trim().toLowerCase();
  if (!payload.email_verified || email !== ALLOWED_OWNER_EMAIL) {
    throw new Error(`Akses ditolak. Endpoint ini khusus untuk akun pemilik ${ALLOWED_OWNER_EMAIL}.`);
  }

  return {
    uid: payload.sub,
    email,
    emailVerified: true,
  };
}

export function timingSafeSecretEquals(provided: string, expected: string): boolean {
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function extractBearerToken(req: Request): string {
  const authHeader = String(req.headers.authorization || '').trim();
  if (/^bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^bearer\s+/i, '').trim();
  }
  return '';
}

export type VerifiedCallerResult =
  | {
      ok: true;
      mode: 'firebase_owner';
      uid: string;
      email: string;
    }
  | {
      ok: true;
      mode: 'cron_secret';
      source: string;
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

export async function verifyOwnerOrCronRequest(
  req: Request,
  options?: { allowCronSecret?: boolean }
): Promise<VerifiedCallerResult> {
  const allowCronSecret = Boolean(options?.allowCronSecret);
  const bearer = extractBearerToken(req);
  const cronHeader = String(req.headers['x-agent-queue-secret'] || '').trim();
  const configuredCronSecret = String(process.env.AGENT_QUEUE_SECRET || '').trim();

  if (allowCronSecret && configuredCronSecret) {
    const candidateSecret = cronHeader || bearer;
    if (candidateSecret && timingSafeSecretEquals(candidateSecret, configuredCronSecret)) {
      const triggerSource =
        String(req.headers['x-trigger-source'] || '').trim().slice(0, 80) || 'cron_trigger';
      return { ok: true, mode: 'cron_secret', source: triggerSource };
    }
  }

  if (bearer && bearer.split('.').length === 3) {
    try {
      const verified = await verifyOwnerFirebaseIdToken(bearer);
      return {
        ok: true,
        mode: 'firebase_owner',
        uid: verified.uid,
        email: verified.email,
      };
    } catch (err: unknown) {
      return {
        ok: false,
        status: 401,
        error: err instanceof Error ? err.message : 'Sesi Google tidak valid.',
      };
    }
  }

  if (allowCronSecret && !configuredCronSecret && (cronHeader || bearer)) {
    return {
      ok: false,
      status: 503,
      error:
        'AGENT_QUEUE_SECRET belum dikonfigurasi di Secrets server AI Studio. Tambahkan AGENT_QUEUE_SECRET terlebih dahulu untuk trigger cron eksternal.',
    };
  }

  return {
    ok: false,
    status: 401,
    error: 'Autentikasi diperlukan. Masuk menggunakan akun Google pemilik atau sertakan Bearer AGENT_QUEUE_SECRET yang sah.',
  };
}
