import { findForCustomer, NOT_FOUND, toPublic } from '@/lib/customer';
import { fail, json, preflight } from '@/lib/http';

export const dynamic = 'force-dynamic';

/** GET /api/bookings/HD-7K3Q9?last4=4821 */
export async function GET(req: Request, ctx: { params: Promise<{ code: string }> }) {
  const { code } = await ctx.params;
  const last4 = new URL(req.url).searchParams.get('last4') || '';
  const b = await findForCustomer(code, last4);
  if (!b) return fail(NOT_FOUND, 404);
  return json({ ok: true, booking: await toPublic(b) });
}

export const OPTIONS = preflight;
