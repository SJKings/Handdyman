import 'server-only';
import { neon } from '@neondatabase/serverless';
import { createStore, type Store } from '@handdyman/shared/store';
import { applyCatalog, SLOTS, upcomingDays, type CatalogService, type Offer, type Settings } from '@handdyman/shared';

let store: Store | null = null;

/** One store per server instance: Postgres when Vercel Storage (Neon) is connected (DATABASE_URL or a prefixed STORAGE_DATABASE_URL, ), else the demo store. */
export function getStore(): Store {
  if (!store) store = createStore({ neon, env: process.env });
  return store;
}

export interface PublicCatalog {
  services: CatalogService[];
  areas: string[];
  slots: string[];
  days: ReturnType<typeof upcomingDays>;
  offers: Pick<Offer, 'code' | 'desc'>[];
  supportPhone: string;
  acceptBookings: boolean;
  demo: boolean;
}

export async function getCatalog(): Promise<PublicCatalog> {
  const s = getStore();
  const [prices, hidden, offers, settings] = await Promise.all([
    s.getKv('prices'), s.getKv('hidden'), s.getKv('offers'), s.getKv('settings')
  ]);
  const set = settings as Settings;
  return {
    services: applyCatalog(prices, hidden).filter((x) => !x.hidden),
    areas: set.areas,
    slots: SLOTS,
    days: upcomingDays(7),
    offers: (offers as Offer[]).filter((o) => o.on).map(({ code, desc }) => ({ code, desc })),
    supportPhone: set.supportPhone,
    acceptBookings: set.acceptBookings,
    demo: s.kind === 'memory'
  };
}

/** Catalogue that still includes hidden services (for validation messages) */
export async function getFullCatalog(): Promise<CatalogService[]> {
  const s = getStore();
  const [prices, hidden] = await Promise.all([s.getKv('prices'), s.getKv('hidden')]);
  return applyCatalog(prices, hidden);
}
