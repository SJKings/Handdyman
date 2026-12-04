import { findForCustomer, isReview, NOT_FOUND, toPublic } from '@/lib/customer';
import { getStore } from '@/lib/server';
import { fail, json, preflight, readBody, str } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function POST(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const body = await readBody(req);
  const b = await findForCustomer(code, str(body.last4, 10));
  if (!b) return fail(NOT_FOUND, 404);
  if (b.status === 'done') return fail('This job is already done.', 409);
  if (isReview(b)) return json({ ok: true, booking: await toPublic({ ...b, status: 'cancelled' }) });
  const u = b.status === 'cancelled' ? b : await getStore().updateBooking(b.code, { status: 'cancelled' });
  return json({ ok: true, booking: await toPublic(u!) });
}

export const OPTIONS = preflight;
