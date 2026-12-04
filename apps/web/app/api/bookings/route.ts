import { validateBooking, publicBooking, type Offer, type Settings } from '@handdyman/shared';
import { getFullCatalog, getStore } from '@/lib/server';
import { fail, json, preflight, readBody, str } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** Create a booking. No account: the customer gets a booking code back. */
export async function POST(req: Request) {
  const body = await readBody(req);
  const store = getStore();
  const settings = (await store.getKv('settings')) as Settings;
  if (!settings.acceptBookings) return fail('We are not taking new bookings right now. Please try again later.', 503);

  const catalog = await getFullCatalog();
  const input = {
    serviceId: str(body.serviceId, 40),
    jobs: Array.isArray(body.jobs) ? body.jobs.map((j) => str(j, 40)).slice(0, 10) : [],
    day: str(body.day, 10),
    slot: str(body.slot, 20),
    name: str(body.name, 80),
    phone: str(body.phone, 30),
    street: str(body.street, 160),
    area: str(body.area, 60),
    notes: str(body.notes, 500),
    pay: body.pay === 'now' ? ('now' as const) : ('after' as const),
    offerCode: str(body.offerCode, 20).toUpperCase()
  };
  const check = validateBooking(input, catalog);
  if (!check.ok || !check.value) return fail('Please check the highlighted details.', 422, { errors: check.errors });

  if (check.value.offerCode) {
    const offers = (await store.getKv('offers')) as Offer[];
    if (!offers.some((o) => o.on && o.code === check.value!.offerCode)) {
      return fail('That offer code is not valid.', 422, { errors: { offerCode: 'That offer code is not valid.' } });
    }
  }

  const source = body.source === 'Website' ? 'Website' : 'App';
  let booking = await store.createBooking(check.value, source);

  if (settings.autoAssign) {
    const pros = (await store.listPros()).filter((p) => p.available);
    const pick = pros.find((p) => p.area.toLowerCase() === booking.area.toLowerCase()) || pros[0];
    if (pick) booking = (await store.updateBooking(booking.code, { proId: pick.id, status: 'assigned' })) || booking;
  }
  const pro = booking.proId ? (await store.listPros()).find((p) => p.id === booking.proId) : null;
  return json({ ok: true, code: booking.code, booking: publicBooking(booking, pro) }, 201);
}

export const OPTIONS = preflight;
