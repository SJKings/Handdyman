import Constants from 'expo-constants';
import {
  applyCatalog, AREAS, DEFAULT_OFFERS, DEFAULT_SETTINGS, SLOTS, upcomingDays,
  type CatalogService, type PublicBooking, type Day
} from '@handdyman/shared';

/** The Next.js website on Vercel is the app's backend. */
export const API_URL: string = (
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl ||
  'https://handdyman.vercel.app'
).replace(/\/$/, '');

export interface Catalog {
  services: CatalogService[];
  areas: string[];
  slots: string[];
  days: Day[];
  offers: { code: string; desc: string }[];
  supportPhone: string;
  acceptBookings: boolean;
  offline?: boolean;
}

/** Used until the live catalogue loads, or when the phone is offline */
export function fallbackCatalog(): Catalog {
  return {
    services: applyCatalog(),
    areas: AREAS,
    slots: SLOTS,
    days: upcomingDays(7),
    offers: DEFAULT_OFFERS.map(({ code, desc }) => ({ code, desc })),
    supportPhone: DEFAULT_SETTINGS.supportPhone,
    acceptBookings: true,
    offline: true
  };
}

export class ApiError extends Error {
  constructor(message: string, public status = 0, public errors: Record<string, string> = {}) { super(message); }
}

async function call<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method: init?.method || 'GET',
      headers: init?.body ? { 'Content-Type': 'application/json' } : undefined,
      body: init?.body ? JSON.stringify(init.body) : undefined
    });
  } catch {
    throw new ApiError('No connection. Check your internet and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.ok === false) throw new ApiError(data.error || 'Something went wrong. Please try again.', res.status, data.errors || {});
  return data as T;
}

export const api = {
  catalog: () => call<Catalog & { ok: true }>('/api/catalog'),
  book: (body: Record<string, unknown>) => call<{ code: string; booking: PublicBooking }>('/api/bookings', { method: 'POST', body: { ...body, source: 'App' } }),
  find: (code: string, last4: string) => call<{ booking: PublicBooking }>(`/api/bookings/${encodeURIComponent(code)}?last4=${encodeURIComponent(last4)}`),
  reschedule: (code: string, last4: string, day: string, slot: string) =>
    call<{ booking: PublicBooking }>(`/api/bookings/${encodeURIComponent(code)}/reschedule`, { method: 'POST', body: { last4, day, slot } }),
  cancel: (code: string, last4: string) => call<{ booking: PublicBooking }>(`/api/bookings/${encodeURIComponent(code)}/cancel`, { method: 'POST', body: { last4 } }),
  resend: (phone: string) => call<{ message: string }>('/api/resend', { method: 'POST', body: { phone } })
};
