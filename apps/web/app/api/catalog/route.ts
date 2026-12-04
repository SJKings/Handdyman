import { getCatalog } from '@/lib/server';
import { json, preflight } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  return json({ ok: true, ...(await getCatalog()) });
}

export const OPTIONS = preflight;
