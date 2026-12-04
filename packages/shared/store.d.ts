import type { Booking, BookingValue, Offer, Pro, Settings, Status } from './index';

export interface Application { id: string; createdAt: string; name: string; phone: string; trade: string; area: string }
export interface KvMap {
  prices: Record<string, number>;
  hidden: Record<string, boolean>;
  offers: Offer[];
  settings: Settings;
}

export interface Store {
  kind: 'memory' | 'postgres';
  init(): Promise<void>;
  getKv<K extends keyof KvMap>(key: K): Promise<KvMap[K]>;
  setKv<K extends keyof KvMap>(key: K, value: KvMap[K]): Promise<KvMap[K]>;
  createBooking(value: BookingValue, source?: string): Promise<Booking>;
  getBooking(code: string): Promise<Booking | null>;
  listBookings(opts?: { status?: Status | 'all'; q?: string }): Promise<Booking[]>;
  findByPhone(phone: string): Promise<Booking[]>;
  updateBooking(code: string, patch: Partial<Pick<Booking, 'status' | 'proId' | 'day' | 'slot' | 'rescheduled' | 'notes'>>): Promise<Booking | null>;
  listPros(): Promise<Pro[]>;
  addPro(p: Partial<Pro> & { name: string }): Promise<Pro>;
  updatePro(id: string, patch: Partial<Pro>): Promise<Pro | null>;
  removePro(id: string): Promise<boolean>;
  addApplication(a: { name: string; phone: string; trade: string; area: string }): Promise<Application>;
  listApplications(): Promise<Application[]>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function createStore(opts?: { neon?: (url: string) => any; env?: Record<string, string | undefined>; databaseUrl?: string }): Store;
export function databaseUrlFromEnv(env?: Record<string, string | undefined>): string;
export function last4Ok(b: Booking, last4: string): boolean;
export const STATUSES: Status[];
