export type ColorKey = 'blue' | 'amber' | 'mint' | 'violet' | 'coral';
export type ServiceId =
  | 'plumbing' | 'electrical' | 'carpentry' | 'painting' | 'ac' | 'appliance'
  | 'assembly' | 'cleaning' | 'pest' | 'moving' | 'gardening' | 'locksmith';
export type Status = 'new' | 'assigned' | 'onway' | 'done' | 'cancelled';
export type PayMode = 'after' | 'now';

export interface Job { id: string; label: string; sub: string; price: number }
export interface Service {
  id: ServiceId; label: string; color: ColorKey; badge?: string; tag: string; desc: string; jobs: Job[];
}
export interface CatalogService extends Service { bg: string; fg: string; icon: string; hidden: boolean; from: number }

export interface BookingInput {
  serviceId: string; jobs: string[]; day: string; slot: string;
  name: string; phone: string; street: string; area: string; notes?: string; pay?: PayMode; offerCode?: string;
}
export interface BookingValue {
  serviceId: string; serviceLabel: string; jobs: { id: string; label: string; price: number }[]; total: number;
  day: string; slot: string; name: string; street: string; area: string; notes: string; phone: string; pay: PayMode; offerCode: string;
}
export interface Booking extends BookingValue {
  code: string; createdAt: string; status: Status; phoneDigits: string; proId: string; source: string; rescheduled: boolean;
}
export interface Pro { id: string; name: string; ini: string; color: string; trade: string; area: string; rating: string; available: boolean }
export interface Offer { code: string; desc: string; on: boolean }
export interface Settings { acceptBookings: boolean; smsCode: boolean; autoAssign: boolean; supportPhone: string; areas: string[] }
export interface PublicBooking {
  code: string; status: Status; statusLabel: string; serviceId: string; serviceLabel: string;
  jobs: { id: string; label: string; price: number }[]; total: number; day: string; dayLabel: string; slot: string;
  street: string; area: string; name: string; pay: PayMode; rescheduled: boolean;
  pro: { name: string; ini: string; color: string; rating: string } | null; createdAt: string;
}
export interface Day { iso: string; dow: string; num: number; mon: string }

export const BRAND: Record<'name' | 'green' | 'green2' | 'mint' | 'violet' | 'ink' | 'muted' | 'tile' | 'border' | 'danger', string>;
export const COLORS: Record<ColorKey, [string, string]>;
export const ICONS: Record<ServiceId, string>;
export const SERVICES: Service[];
export const AREAS: string[];
export const SLOTS: string[];
export const STATUSES: Status[];
export const STATUS_LABELS: Record<Status, string>;
export const PAY: Record<PayMode, string>;
export const DEFAULT_OFFERS: Offer[];
export const DEFAULT_PROS: Pro[];
export const DEFAULT_SETTINGS: Settings;
export const CODE_ALPHABET: string;

export function generateCode(): string;
export function normalizeCode(input: unknown): string;
export function digits(s: unknown): string;
export function formatNaira(n: number): string;
export function serviceById(id: string): Service | undefined;
export function applyCatalog(prices?: Record<string, number | string>, hidden?: Record<string, boolean>): CatalogService[];
export function upcomingDays(count?: number, from?: string | number | Date): Day[];
export function formatDay(iso: string): string;
export function validateBooking(input: Partial<BookingInput> | null | undefined, catalog?: CatalogService[]):
  { ok: boolean; errors: Partial<Record<keyof BookingInput, string>>; value: BookingValue | null };
export function publicBooking(b: Booking | null, pro?: Pro | null): PublicBooking | null;

export interface LegalSection { title: string; paragraphs?: string[]; bullets?: string[]; after?: string[] }
export const CONTACT: { email: string; website: string; privacyUrl: string };
export const PRIVACY: { title: string; updated: string; intro: string[]; sections: LegalSection[] };
export function areaLabel(area: string): string;
