import { digits } from '@handdyman/shared';
import { getStore } from '@/lib/server';
import { fail, json, preflight, readBody, str } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const body = await readBody(req);
  const a = { name: str(body.name, 80), phone: str(body.phone, 30), trade: str(body.trade, 60), area: str(body.area, 60) };
  if (!a.name || digits(a.phone).length < 10 || !a.trade || !a.area) {
    return fail('Please add your name, a full phone number, your trade and your area.', 422);
  }
  await getStore().addApplication(a);
  return json({ ok: true, message: `Thanks, ${a.name.split(' ')[0]}! We will call you within 2 working days.` }, 201);
}

export const OPTIONS = preflight;
