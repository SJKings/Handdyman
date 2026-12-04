'use strict';
/**
 * Handdyman data store.
 *
 * - With a Postgres URL (Vercel → Storage → Neon/Postgres adds DATABASE_URL / POSTGRES_URL),
 *   data lives in Postgres. Tables are created automatically on first use.
 * - Without one, an in-memory demo store is used so the apps still run (data resets on restart).
 *
 * The Postgres driver is passed in by the app (`neon` from @neondatabase/serverless) so this
 * package has no dependencies of its own.
 */
const {
  DEFAULT_OFFERS, DEFAULT_PROS, DEFAULT_SETTINGS, STATUSES,
  generateCode, normalizeCode, digits
} = require('./index');

/**
 * Finds the Postgres URL Vercel Storage (Neon) added. Vercel may put a custom prefix on the
 * names (e.g. STORAGE_DATABASE_URL), so any <PREFIX>_DATABASE_URL / <PREFIX>_POSTGRES_URL counts too.
 */
function databaseUrlFromEnv(env) {
  const e = env || process.env;
  for (const k of ['DATABASE_URL', 'POSTGRES_URL', 'POSTGRES_PRISMA_URL', 'NEON_DATABASE_URL']) if (e[k]) return e[k];
  const keys = Object.keys(e).sort();
  for (const suffix of ['_DATABASE_URL', '_POSTGRES_URL']) {
    const k = keys.find((x) => x.endsWith(suffix) && /^postgres(ql)?:\/\//.test(String(e[x] || '')));
    if (k) return e[k];
  }
  return '';
}

function matchesQuery(b, q) {
  if (!q) return true;
  const t = String(q).trim().toLowerCase();
  if (!t) return true;
  const d = digits(t);
  return b.code.toLowerCase().includes(t) ||
    String(b.name || '').toLowerCase().includes(t) ||
    String(b.area || '').toLowerCase().includes(t) ||
    (d.length >= 3 && String(b.phoneDigits || '').includes(d));
}

function last4Ok(b, last4) {
  const l = digits(last4);
  return l.length === 4 && String(b.phoneDigits || '').endsWith(l);
}

function slugId(name) {
  return String(name || 'pro').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) + '-' + Math.random().toString(36).slice(2, 6);
}

function initials(name) {
  return String(name || '?').trim().split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
}

const PRO_COLORS = ['#5A3FF0', '#11573F', '#C2412D', '#2453C4', '#A55D00', '#0E7A4B'];

/* ------------------------------------------------------------------ memory */

function demoBookings() {
  const today = new Date();
  const iso = (add) => {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + add);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  const mk = (code, name, phone, serviceId, serviceLabel, job, price, slot, status, proId, area, street, source, add) => ({
    code, name, phone, phoneDigits: digits(phone), serviceId, serviceLabel,
    jobs: [{ id: job[0], label: job[1], price }], total: price, day: iso(add || 0), slot, status, proId,
    area, street, notes: '', pay: 'after', offerCode: '', source, rescheduled: false,
    createdAt: new Date(Date.now() - Math.random() * 86400000).toISOString()
  });
  return [
    mk('HD-7K3Q9', 'Lina M.', '+234 803 555 4821', 'plumbing', 'Plumbing', ['leak', 'Leak repair'], 15000, '10 – 12 pm', 'onway', 'yusuf', 'Lekki', '14 Admiralty Way, Apt 302', 'App'),
    mk('HD-9PL2M', 'Sara K.', '+234 802 111 1190', 'electrical', 'Electrical', ['socket', 'Socket repair'], 10000, '8 – 10 am', 'new', '', 'Ikeja', '22 Allen Avenue', 'App'),
    mk('HD-3TX8B', 'Omar H.', '+234 809 222 5503', 'ac', 'AC repair', ['service', 'AC service'], 15000, '12 – 2 pm', 'new', '', 'Victoria Island', '5 Adeola Odeku', 'Website'),
    mk('HD-2RW5C', 'David P.', '+234 805 333 7734', 'assembly', 'Furniture assembly', ['wardrobe', 'Wardrobe'], 18000, '10 – 12 pm', 'assigned', 'amara', 'Yaba', '90 Herbert Macaulay Way', 'App'),
    mk('HD-6NB1Q', 'Fatima Z.', '+234 806 444 2268', 'painting', 'Painting', ['room', 'One room'], 80000, '8 – 10 am', 'assigned', 'chen', 'Surulere', '3 Bode Thomas Street', 'Website', 1),
    mk('HD-8CQ3K', 'Aisha N.', '+234 807 666 3315', 'appliance', 'Appliances', ['washer', 'Washing machine'], 15000, '8 – 10 am', 'done', 'yusuf', 'Lekki', '7 Freedom Way', 'App')
  ];
}

function createMemoryStore() {
  const g = globalThis;
  if (!g.__handdymanMemory) {
    g.__handdymanMemory = {
      bookings: demoBookings(),
      pros: DEFAULT_PROS.map((p) => ({ ...p })),
      kv: { prices: {}, hidden: {}, offers: DEFAULT_OFFERS.map((o) => ({ ...o })), settings: { ...DEFAULT_SETTINGS } },
      applications: []
    };
  }
  const m = g.__handdymanMemory;
  const clone = (x) => JSON.parse(JSON.stringify(x));
  return {
    kind: 'memory',
    async init() {},
    async getKv(key) { return clone(m.kv[key]); },
    async setKv(key, value) { m.kv[key] = clone(value); return clone(value); },
    async createBooking(value, source) {
      let code = generateCode();
      while (m.bookings.some((b) => b.code === code)) code = generateCode();
      const b = { ...clone(value), code, phoneDigits: digits(value.phone), status: 'new', proId: '', source: source || 'App', rescheduled: false, createdAt: new Date().toISOString() };
      m.bookings.unshift(b);
      return clone(b);
    },
    async getBooking(code) {
      const c = normalizeCode(code);
      const b = m.bookings.find((x) => x.code === c);
      return b ? clone(b) : null;
    },
    async listBookings(opts) {
      const o = opts || {};
      return clone(m.bookings.filter((b) => (!o.status || o.status === 'all' || b.status === o.status) && matchesQuery(b, o.q)));
    },
    async findByPhone(phone) {
      const d = digits(phone);
      return clone(m.bookings.filter((b) => d.length >= 10 && b.phoneDigits.endsWith(d.slice(-10))));
    },
    async updateBooking(code, patch) {
      const b = m.bookings.find((x) => x.code === normalizeCode(code));
      if (!b) return null;
      Object.assign(b, clone(patch));
      return clone(b);
    },
    async listPros() { return clone(m.pros); },
    async addPro(p) { const pro = { id: slugId(p.name), ini: initials(p.name), color: PRO_COLORS[m.pros.length % PRO_COLORS.length], rating: 'New', available: true, ...clone(p) }; m.pros.push(pro); return clone(pro); },
    async updatePro(id, patch) { const p = m.pros.find((x) => x.id === id); if (!p) return null; Object.assign(p, clone(patch)); return clone(p); },
    async removePro(id) { m.pros = m.pros.filter((x) => x.id !== id); m.bookings.forEach((b) => { if (b.proId === id) b.proId = ''; }); return true; },
    async addApplication(a) { const app = { id: String(Date.now()), createdAt: new Date().toISOString(), ...clone(a) }; m.applications.unshift(app); return clone(app); },
    async listApplications() { return clone(m.applications); }
  };
}

/* ---------------------------------------------------------------- postgres */

function rowToBooking(r) {
  if (!r) return null;
  return {
    code: r.code, createdAt: new Date(r.created_at).toISOString(), status: r.status,
    serviceId: r.service_id, serviceLabel: r.service_label, jobs: typeof r.jobs === 'string' ? JSON.parse(r.jobs) : (r.jobs || []),
    total: Number(r.total) || 0, day: r.day, slot: r.slot, name: r.name, phone: r.phone, phoneDigits: r.phone_digits,
    street: r.street, area: r.area, notes: r.notes || '', pay: r.pay, offerCode: r.offer_code || '',
    proId: r.pro_id || '', source: r.source, rescheduled: !!r.rescheduled
  };
}

function rowToPro(r) {
  return { id: r.id, name: r.name, ini: r.ini, color: r.color, trade: r.trade, area: r.area, rating: r.rating, available: !!r.available };
}

function createPgStore(url, neon) {
  const sql = neon(url);
  let ready = null;
  const init = () => {
    if (!ready) {
      ready = (async () => {
        await sql`CREATE TABLE IF NOT EXISTS hd_bookings (
          code text PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'new',
          service_id text NOT NULL, service_label text NOT NULL, jobs jsonb NOT NULL DEFAULT '[]', total integer NOT NULL DEFAULT 0,
          day text NOT NULL, slot text NOT NULL, name text NOT NULL, phone text NOT NULL, phone_digits text NOT NULL,
          street text NOT NULL, area text NOT NULL, notes text NOT NULL DEFAULT '', pay text NOT NULL DEFAULT 'after',
          offer_code text NOT NULL DEFAULT '', pro_id text NOT NULL DEFAULT '', source text NOT NULL DEFAULT 'App',
          rescheduled boolean NOT NULL DEFAULT false)`;
        await sql`CREATE INDEX IF NOT EXISTS hd_bookings_created ON hd_bookings (created_at DESC)`;
        await sql`CREATE TABLE IF NOT EXISTS hd_pros (
          id text PRIMARY KEY, name text NOT NULL, ini text NOT NULL, color text NOT NULL, trade text NOT NULL DEFAULT '',
          area text NOT NULL DEFAULT '', rating text NOT NULL DEFAULT 'New', available boolean NOT NULL DEFAULT true,
          created_at timestamptz NOT NULL DEFAULT now())`;
        await sql`CREATE TABLE IF NOT EXISTS hd_kv (key text PRIMARY KEY, value jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now())`;
        await sql`CREATE TABLE IF NOT EXISTS hd_applications (
          id bigserial PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(), name text NOT NULL, phone text NOT NULL,
          trade text NOT NULL, area text NOT NULL)`;
      })().catch((e) => { ready = null; throw e; });
    }
    return ready;
  };
  const DEFAULT_KV = { prices: {}, hidden: {}, offers: DEFAULT_OFFERS, settings: DEFAULT_SETTINGS };
  return {
    kind: 'postgres',
    init,
    async getKv(key) {
      await init();
      const rows = await sql`SELECT value FROM hd_kv WHERE key = ${key}`;
      if (!rows.length) return JSON.parse(JSON.stringify(DEFAULT_KV[key] ?? null));
      const v = rows[0].value;
      return typeof v === 'string' ? JSON.parse(v) : v;
    },
    async setKv(key, value) {
      await init();
      const json = JSON.stringify(value);
      await sql`INSERT INTO hd_kv (key, value, updated_at) VALUES (${key}, ${json}::jsonb, now())
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
      return value;
    },
    async createBooking(value, source) {
      await init();
      for (let i = 0; i < 6; i++) {
        const code = generateCode();
        const rows = await sql`INSERT INTO hd_bookings
          (code, service_id, service_label, jobs, total, day, slot, name, phone, phone_digits, street, area, notes, pay, offer_code, source)
          VALUES (${code}, ${value.serviceId}, ${value.serviceLabel}, ${JSON.stringify(value.jobs)}::jsonb, ${value.total}, ${value.day},
            ${value.slot}, ${value.name}, ${value.phone}, ${digits(value.phone)}, ${value.street}, ${value.area}, ${value.notes || ''},
            ${value.pay}, ${value.offerCode || ''}, ${source || 'App'})
          ON CONFLICT (code) DO NOTHING RETURNING *`;
        if (rows.length) return rowToBooking(rows[0]);
      }
      throw new Error('Could not allocate a booking code');
    },
    async getBooking(code) {
      await init();
      const c = normalizeCode(code);
      if (!c) return null;
      const rows = await sql`SELECT * FROM hd_bookings WHERE code = ${c}`;
      return rowToBooking(rows[0]);
    },
    async listBookings(opts) {
      await init();
      const o = opts || {};
      const rows = o.status && o.status !== 'all'
        ? await sql`SELECT * FROM hd_bookings WHERE status = ${o.status} ORDER BY created_at DESC LIMIT 500`
        : await sql`SELECT * FROM hd_bookings ORDER BY created_at DESC LIMIT 500`;
      return rows.map(rowToBooking).filter((b) => matchesQuery(b, o.q));
    },
    async findByPhone(phone) {
      await init();
      const d = digits(phone).slice(-10);
      if (d.length < 10) return [];
      const rows = await sql`SELECT * FROM hd_bookings WHERE right(phone_digits, 10) = ${d} ORDER BY created_at DESC LIMIT 20`;
      return rows.map(rowToBooking);
    },
    async updateBooking(code, patch) {
      await init();
      const cur = await this.getBooking(code);
      if (!cur) return null;
      const n = { ...cur, ...patch };
      const rows = await sql`UPDATE hd_bookings SET status = ${n.status}, pro_id = ${n.proId || ''}, day = ${n.day}, slot = ${n.slot},
        rescheduled = ${!!n.rescheduled}, notes = ${n.notes || ''} WHERE code = ${cur.code} RETURNING *`;
      return rowToBooking(rows[0]);
    },
    async listPros() {
      await init();
      const rows = await sql`SELECT * FROM hd_pros ORDER BY created_at`;
      return rows.map(rowToPro);
    },
    async addPro(p) {
      await init();
      const count = (await sql`SELECT count(*)::int AS n FROM hd_pros`)[0].n;
      const pro = { id: slugId(p.name), ini: initials(p.name), color: PRO_COLORS[count % PRO_COLORS.length], rating: 'New', available: true, ...p };
      await sql`INSERT INTO hd_pros (id, name, ini, color, trade, area, rating, available)
        VALUES (${pro.id}, ${pro.name}, ${pro.ini}, ${pro.color}, ${pro.trade || ''}, ${pro.area || ''}, ${pro.rating}, ${pro.available})`;
      return pro;
    },
    async updatePro(id, patch) {
      await init();
      const rows = await sql`SELECT * FROM hd_pros WHERE id = ${id}`;
      if (!rows.length) return null;
      const n = { ...rowToPro(rows[0]), ...patch };
      await sql`UPDATE hd_pros SET name = ${n.name}, trade = ${n.trade}, area = ${n.area}, available = ${!!n.available} WHERE id = ${id}`;
      return n;
    },
    async removePro(id) {
      await init();
      await sql`DELETE FROM hd_pros WHERE id = ${id}`;
      await sql`UPDATE hd_bookings SET pro_id = '' WHERE pro_id = ${id}`;
      return true;
    },
    async addApplication(a) {
      await init();
      const rows = await sql`INSERT INTO hd_applications (name, phone, trade, area) VALUES (${a.name}, ${a.phone}, ${a.trade}, ${a.area}) RETURNING id, created_at`;
      return { id: String(rows[0].id), createdAt: new Date(rows[0].created_at).toISOString(), ...a };
    },
    async listApplications() {
      await init();
      const rows = await sql`SELECT * FROM hd_applications ORDER BY created_at DESC LIMIT 200`;
      return rows.map((r) => ({ id: String(r.id), createdAt: new Date(r.created_at).toISOString(), name: r.name, phone: r.phone, trade: r.trade, area: r.area }));
    }
  };
}

/**
 * createStore({ neon, env }) → store
 * Pass `neon` from '@neondatabase/serverless'. Without a database URL, returns the in-memory demo store.
 */
function createStore(opts) {
  const o = opts || {};
  const url = o.databaseUrl || databaseUrlFromEnv(o.env);
  if (url && typeof o.neon === 'function') return createPgStore(url, o.neon);
  return createMemoryStore();
}

module.exports = { createStore, databaseUrlFromEnv, last4Ok, STATUSES };
