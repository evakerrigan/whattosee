import crypto from 'node:crypto';
import type { Request, Response, NextFunction, CookieOptions } from 'express';

const COOKIE_NAME = 'wts_admin';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getAdminPassword(): string | undefined {
  return process.env.ADMIN_PASSWORD?.trim() || undefined;
}

function getSigningSecret(): string {
  const custom = process.env.ADMIN_SESSION_SECRET?.trim();
  if (custom) return custom;
  const pwd = getAdminPassword() ?? 'fallback';
  return crypto.createHash('sha256').update(`wts-admin:${pwd}`).digest('hex');
}

function signToken(expiresAt: number): string {
  const payload = String(expiresAt);
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const expected = crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('hex');

  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function parseCookie(
  cookieHeader: string | undefined,
  name: string
): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS,
  };
}

export function isAdminConfigured(): boolean {
  return Boolean(getAdminPassword());
}

export function verifyAdminPassword(input: string): boolean {
  const expected = getAdminPassword();
  if (!expected) return false;
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function setAdminSessionCookie(res: Response): void {
  const token = signToken(Date.now() + SESSION_TTL_MS);
  res.cookie(COOKIE_NAME, token, getCookieOptions());
}

export function clearAdminSessionCookie(res: Response): void {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

export function isAdminRequest(req: Request): boolean {
  if (!isAdminConfigured()) return false;
  const token = parseCookie(req.headers.cookie, COOKIE_NAME);
  return token ? verifyToken(token) : false;
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!isAdminConfigured()) {
    res.status(503).json({ error: 'ADMIN_PASSWORD is not configured' });
    return;
  }
  if (!isAdminRequest(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}
