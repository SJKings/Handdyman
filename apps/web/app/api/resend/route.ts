import { digits } from '@handdyman/shared';
import { getStore } from '@/lib/server';
import { fail, json, preflight, readBody, str } from '@/lib/http';

export const dynamic = 'force-dynamic';

/**
 * "Lost your code?" — looks up bookings for the phone number.
 * The reply never says whether a booking exists, so numbers cannot be probed.
 * Hook an SMS provider in here (e.g. Termii, Twilio) to actually text the code.
 */
export async function POST(req: Request) {
  const body = await readBody(req);
  const phone = str(body.phone, 30);
  const d = digits(phone);
  if (d.length < 10) return fail('Enter the full phone number you booked with.', 422);
  const found = await getStore().findByPhone(phone);
  if (found.length) console.info(`[resend] ${found.length} booking(s) for •••• ${d.slice(-4)}`);
  return json({ ok: true, message: `If we have a booking for •••• ${d.slice(-4)}, we have texted the code to it.` });
}

export const OPTIONS = preflight;
