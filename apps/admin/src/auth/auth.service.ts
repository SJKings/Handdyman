import { Injectable } from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE = 'hd_admin';
const SESSION_HOURS = 12;

/**
 * Password sign-in for the admin.
 * The password is the ADMIN_PASSWORD environment variable, created and changed in Vercel
 * (Project → Settings → Environment Variables). Sessions are signed with a key derived from it,
 * so changing the password in Vercel signs every device out.
 */
@Injectable()
export class AuthService {
  private attempts = new Map<string, { n: number; until: number }>();

  get configured(): boolean {
    return (process.env.ADMIN_PASSWORD || '').length > 0;
  }

  get weak(): boolean {
    return this.configured && (process.env.ADMIN_PASSWORD || '').length < 10;
  }

  private key(): Buffer {
    return createHmac('sha256', 'handdyman-admin-session:' + (process.env.ADMIN_SESSION_SECRET || ''))
      .update(process.env.ADMIN_PASSWORD || '')
      .digest();
  }

  checkPassword(given: string): boolean {
    if (!this.configured) return false;
    const a = createHmac('sha256', 'cmp').update(String(given)).digest();
    const b = createHmac('sha256', 'cmp').update(process.env.ADMIN_PASSWORD || '').digest();
    return timingSafeEqual(a, b);
  }

  /** Simple per-instance brake on guessing: 8 tries per 15 minutes per address */
  limited(ip: string): boolean {
    const now = Date.now();
    const a = this.attempts.get(ip);
    return !!a && a.until > now && a.n >= 8;
  }

  failed(ip: string) {
    const now = Date.now();
    const a = this.attempts.get(ip);
    if (!a || a.until < now) this.attempts.set(ip, { n: 1, until: now + 15 * 60 * 1000 });
    else a.n += 1;
  }

  cleared(ip: string) {
    this.attempts.delete(ip);
  }

  issue(): { token: string; maxAge: number } {
    const exp = Date.now() + SESSION_HOURS * 3600 * 1000;
    const sig = createHmac('sha256', this.key()).update(String(exp)).digest('base64url');
    return { token: `${exp}.${sig}`, maxAge: SESSION_HOURS * 3600 };
  }

  verify(token: string | undefined): boolean {
    if (!this.configured || !token) return false;
    const [exp, sig] = token.split('.');
    if (!exp || !sig || !/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
    const want = createHmac('sha256', this.key()).update(exp).digest();
    let got: Buffer;
    try { got = Buffer.from(sig, 'base64url'); } catch { return false; }
    return got.length === want.length && timingSafeEqual(got, want);
  }
}

export function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return undefined;
}
