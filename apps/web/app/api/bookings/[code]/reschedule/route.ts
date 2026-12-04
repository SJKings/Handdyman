import { SLOTS } from '@handdyman/shared';
import { findForCustomer, isReview, NOT_FOUND, toPublic } from '@/lib/customer';
import { getStore } from '@/lib/server';
import { fail, json, preflight, readBody, str } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const body = await readBody(req);
  const b = await findForCustomer(code, str(body.last4, 10));
  if (!b) return fail(NOT_FOUND, 404);
  if (b.status === 'cancelled' || b.status === 'done') return fail('This booking can no longer be changed.', 409);
  const day = str(body.day, 10);
  const slot = str(body.slot, 20);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !SLOTS.includes(slot)) return fail('Pick a new day and arrival window.', 422);
  if (isReview(b)) return json({ ok: true, booking: await toPublic({ ...b, day, slot, rescheduled: true }) });
  const u = await getStore().updateBooking(b.code, { day, slot, rescheduled: true });
  return json({ ok: true, booking: await toPublic(u!) });
}

export const OPTIONS = preflight;
