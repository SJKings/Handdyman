import { getStore } from '@/lib/server';
import { json } from '@/lib/http';

export const dynamic = 'force-dynamic';

export async function GET() {
  const s = getStore();
  try {
    await s.init();
    return json({ ok: true, store: s.kind });
  } catch {
    return json({ ok: false, store: s.kind, error: 'Database unreachable' }, 503);
  }
}
