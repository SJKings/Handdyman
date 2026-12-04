import { NextResponse } from 'next/server';

/** The mobile app (and its web preview) call this API from other origins. No cookies are used, so `*` is safe. */
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400'
};

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { ...CORS, 'Cache-Control': 'no-store' } });
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return json({ ok: false, error: message, ...extra }, status);
}

export function preflight() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function readBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const b = await req.json();
    return b && typeof b === 'object' ? (b as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function str(v: unknown, max = 200): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}
