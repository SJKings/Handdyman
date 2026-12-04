import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { digits, type PublicBooking } from '@handdyman/shared';
import { api, fallbackCatalog, type Catalog } from './api';

export interface Draft {
  serviceId: string;
  jobs: string[];
  day: string;
  slot: string;
  pay: 'after' | 'now';
  street: string;
  area: string;
  name: string;
  phone: string;
  notes: string;
  offerCode: string;
}

interface Ctx {
  catalog: Catalog;
  reloadCatalog: () => void;
  area: string;
  setArea: (a: string) => void;
  draft: Draft;
  setDraft: (patch: Partial<Draft>) => void;
  startService: (serviceId: string) => void;
  /** Booking most recently made or opened on this device, with the last 4 digits that unlock it */
  current: { booking: PublicBooking; last4: string } | null;
  setCurrent: (b: PublicBooking, last4: string) => void;
  /** Last 4 digits of the phone used in the latest booking from this device */
  lastPhone4: string;
}

const BookingContext = createContext<Ctx | null>(null);

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>(fallbackCatalog);
  const [area, setArea] = useState('Lekki');
  const [current, setCurrentState] = useState<Ctx['current']>(null);
  const [lastPhone4, setLastPhone4] = useState('');
  const [draft, setDraftState] = useState<Draft>(() => {
    const cat = fallbackCatalog();
    return { serviceId: 'plumbing', jobs: ['leak'], day: cat.days[1].iso, slot: cat.slots[1], pay: 'after', street: '', area: 'Lekki', name: '', phone: '', notes: '', offerCode: '' };
  });

  const reloadCatalog = useCallback(() => {
    api.catalog().then((c) => setCatalog({ ...c, offline: false })).catch(() => setCatalog((x) => ({ ...x, offline: true })));
  }, []);
  useEffect(reloadCatalog, [reloadCatalog]);

  const setDraft = useCallback((patch: Partial<Draft>) => setDraftState((d) => ({ ...d, ...patch })), []);
  const startService = useCallback((serviceId: string) => {
    const svc = catalog.services.find((s) => s.id === serviceId);
    setDraftState((d) => ({ ...d, serviceId, jobs: svc && d.serviceId !== serviceId ? [svc.jobs[0].id] : d.serviceId === serviceId ? d.jobs : [] }));
  }, [catalog.services]);
  const setCurrent = useCallback((booking: PublicBooking, last4: string) => {
    setCurrentState({ booking, last4 });
    setLastPhone4(digits(last4).slice(-4));
  }, []);
  const chooseArea = useCallback((a: string) => { setArea(a); setDraftState((d) => ({ ...d, area: a })); }, []);

  const value = useMemo<Ctx>(() => ({
    catalog, reloadCatalog, area, setArea: chooseArea, draft, setDraft, startService, current, setCurrent, lastPhone4
  }), [catalog, reloadCatalog, area, chooseArea, draft, setDraft, startService, current, setCurrent, lastPhone4]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): Ctx {
  const c = useContext(BookingContext);
  if (!c) throw new Error('useBooking must be used inside BookingProvider');
  return c;
}
