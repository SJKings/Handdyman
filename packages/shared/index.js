'use strict';
/**
 * Handdyman shared catalogue and booking rules.
 * Plain CommonJS so the Next.js website, the NestJS admin and the Expo app can all use it unbuilt.
 */

const BRAND = {
  name: 'Handdyman',
  green: '#0B3B2C',
  green2: '#11573F',
  mint: '#2ED18A',
  violet: '#5A3FF0',
  ink: '#0F1F1A',
  muted: '#4D5E58',
  tile: '#F3F5F4',
  border: '#E3E8E6',
  danger: '#B3361F'
};

/** Pastel background / icon colour pairs */
const COLORS = {
  blue: ['#E5EEFF', '#2453C4'],
  amber: ['#FFF1DB', '#A55D00'],
  mint: ['#E2F7EC', '#0E7A4B'],
  violet: ['#EEEAFF', '#5A3FF0'],
  coral: ['#FFE7E2', '#C2412D']
};

/** 24x24 stroke icon paths (one combined `d` per glyph) */
const ICONS = {
  plumbing: 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z',
  electrical: 'M13 2 3 14h9l-1 8 10-12h-9l1-8z',
  carpentry: 'm15 12-8.5 8.5a2.12 2.12 0 0 1-3-3L12 9 M17.64 15 22 10.64 m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91',
  painting: 'M4 2h12a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M18 5h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-8a2 2 0 0 0-2 2v2 M9 15h2a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z',
  ac: 'M2 12h20 M12 2v20 m20 16-4-4 4-4 m4 8 4 4-4 4 m16 4-4 4-4-4 m8 20 4-4 4 4',
  appliance: 'M5 2h14a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z M12 18a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M7 6h.01 M10 6h.01',
  assembly: 'M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3 M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z M4 18v2 M20 18v2',
  cleaning: 'M9.94 15.5a2 2 0 0 0-1.44-1.44l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0l1.58 6.13a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96l-6.13 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z M20 3v4 M22 5h-4',
  pest: 'm8 2 1.88 1.88 M14.12 3.88 16 2 M9 7.13v-1a3 3 0 1 1 6 0v1 M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6 M12 20v-9 M6.53 9C4.6 8.8 3 7.1 3 5 M6 13H2 M3 21c0-2.1 1.7-3.9 3.8-4 M20.97 5c0 2.1-1.6 3.8-3.5 4 M22 13h-4 M17.2 17c2.1.1 3.8 1.9 3.8 4',
  moving: 'M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2 M15 18H9 M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14 M17 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  gardening: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12',
  locksmith: 'M7.5 21a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11z M21 2l-9.6 9.6 M15.5 7.5l3 3L22 7l-3-3'
};

/** Service catalogue. Prices are starting prices in Naira; the admin can override them. */
const SERVICES = [
  { id: 'plumbing', label: 'Plumbing', color: 'blue', badge: 'Same day', tag: 'Leaks, taps, drains & heaters', desc: 'Leaks, taps, toilets, drains and water heaters.', jobs: [
    { id: 'leak', label: 'Leak repair', sub: 'Taps, pipes, under-sink', price: 15000 },
    { id: 'tap', label: 'Tap or mixer install', sub: 'Kitchen or bathroom', price: 12000 },
    { id: 'toilet', label: 'Toilet repair', sub: 'Flush, cistern, seal', price: 18000 },
    { id: 'drain', label: 'Drain unblocking', sub: 'Sink, shower, floor drain', price: 14000 },
    { id: 'heater', label: 'Water heater service', sub: 'Check, descale, fix', price: 25000 }] },
  { id: 'electrical', label: 'Electrical', color: 'amber', tag: 'Sockets, lights, breakers & fans', desc: 'Sockets, lights, switches, breakers and fans.', jobs: [
    { id: 'socket', label: 'Socket repair', sub: 'Dead or sparking sockets', price: 10000 },
    { id: 'light', label: 'Light fitting', sub: 'Ceiling, wall or outdoor', price: 12000 },
    { id: 'fan', label: 'Ceiling fan install', sub: 'Mount and wire', price: 15000 },
    { id: 'breaker', label: 'Breaker / fuse fault', sub: 'Trips and outages', price: 18000 }] },
  { id: 'carpentry', label: 'Carpentry', color: 'coral', tag: 'Doors, shelves & cabinets', desc: 'Doors, hinges, shelves, cabinets and repairs.', jobs: [
    { id: 'door', label: 'Door repair', sub: 'Hinges, handles, alignment', price: 15000 },
    { id: 'shelf', label: 'Shelf install', sub: 'Per shelf', price: 10000 },
    { id: 'cabinet', label: 'Cabinet fix', sub: 'Doors, drawers, runners', price: 18000 }] },
  { id: 'painting', label: 'Painting', color: 'violet', tag: 'Touch-ups or whole rooms', desc: 'Touch-ups, single walls or whole rooms.', jobs: [
    { id: 'touch', label: 'Touch-ups', sub: 'Marks and patches', price: 20000 },
    { id: 'wall', label: 'One wall', sub: 'Up to 4 m wide', price: 35000 },
    { id: 'room', label: 'One room', sub: 'Walls only', price: 80000 }] },
  { id: 'ac', label: 'AC repair', color: 'blue', badge: 'Same day', tag: 'Service, gas top-up & faults', desc: 'Service, gas top-up, cleaning and fault fixes.', jobs: [
    { id: 'service', label: 'AC service', sub: 'Clean filters and coils', price: 15000 },
    { id: 'gas', label: 'Gas top-up', sub: 'Recharge refrigerant', price: 25000 },
    { id: 'acleak', label: 'Water leak fix', sub: 'Drain line and tray', price: 18000 },
    { id: 'install', label: 'AC installation', sub: 'Split unit, per unit', price: 45000 }] },
  { id: 'appliance', label: 'Appliances', color: 'mint', tag: 'Washers, fridges & cookers', desc: 'Washers, fridges, ovens and dishwashers.', jobs: [
    { id: 'washer', label: 'Washing machine', sub: 'Not draining or spinning', price: 15000 },
    { id: 'fridge', label: 'Fridge / freezer', sub: 'Not cooling', price: 18000 },
    { id: 'cooker', label: 'Cooker / oven', sub: 'Burners and ignition', price: 12000 }] },
  { id: 'assembly', label: 'Furniture assembly', color: 'amber', tag: 'Beds, wardrobes, desks & TVs', desc: 'Flat-pack beds, wardrobes, desks and TVs.', jobs: [
    { id: 'bed', label: 'Bed frame', sub: 'Any size', price: 10000 },
    { id: 'wardrobe', label: 'Wardrobe', sub: 'Up to 3 doors', price: 18000 },
    { id: 'tv', label: 'TV wall mount', sub: 'Up to 65"', price: 12000 }] },
  { id: 'cleaning', label: 'Deep cleaning', color: 'violet', tag: 'Move-in, move-out & after repairs', desc: 'Move-in, move-out and after-repair cleans.', jobs: [
    { id: 'flat', label: '1–2 bedroom flat', sub: 'Kitchen, baths, floors', price: 25000 },
    { id: 'house', label: '3–4 bedroom house', sub: 'Whole home', price: 45000 },
    { id: 'post', label: 'After-repair clean', sub: 'Dust and debris', price: 15000 }] },
  { id: 'pest', label: 'Pest control', color: 'mint', tag: 'Roaches, ants, bed bugs & rodents', desc: 'Cockroaches, ants, bed bugs and rodents.', jobs: [
    { id: 'roach', label: 'Cockroaches & ants', sub: 'Whole home spray', price: 18000 },
    { id: 'bedbug', label: 'Bed bugs', sub: 'Two visits', price: 30000 },
    { id: 'rodent', label: 'Rodents', sub: 'Traps and sealing', price: 22000 }] },
  { id: 'moving', label: 'Moving help', color: 'coral', tag: 'Loading, lifting & small moves', desc: 'Loading, lifting and small moves across town.', jobs: [
    { id: 'helpers', label: 'Two helpers, 3 hours', sub: 'Lifting and loading', price: 30000 },
    { id: 'van', label: 'Helpers + van', sub: 'Within the same city', price: 60000 }] },
  { id: 'gardening', label: 'Gardening', color: 'mint', tag: 'Trimming, lawns & planting', desc: 'Trimming, planting, lawns and irrigation.', jobs: [
    { id: 'lawn', label: 'Lawn mowing', sub: 'Up to 200 m²', price: 12000 },
    { id: 'hedge', label: 'Hedge trimming', sub: 'Per hour', price: 10000 },
    { id: 'plant', label: 'Planting', sub: 'Beds and pots', price: 15000 }] },
  { id: 'locksmith', label: 'Locksmith', color: 'amber', tag: 'Lock-outs, lock changes & smart locks', desc: 'Lock-outs, lock changes and smart locks.', jobs: [
    { id: 'lockout', label: 'Lock-out', sub: 'Get back in, no damage', price: 10000 },
    { id: 'change', label: 'Lock change', sub: 'Per lock, parts extra', price: 15000 },
    { id: 'smart', label: 'Smart lock install', sub: 'Your lock, our fitting', price: 20000 }] }
];

const AREAS = ['Lekki', 'Ikeja', 'Victoria Island', 'Yaba', 'Surulere', 'Ajah', 'Wuse', 'Maitama'];
const ABUJA_AREAS = ['Wuse', 'Maitama', 'Garki', 'Asokoro', 'Gwarinpa', 'Jabi', 'Utako', 'Wuye', 'Kubwa', 'Lugbe'];
/** "Lekki, Lagos" / "Wuse, Abuja"; areas added in the admin that we don't know are shown as-is */
function areaLabel(area) {
  const a = String(area || '').trim();
  if (!a) return '';
  if (ABUJA_AREAS.includes(a)) return a + ', Abuja';
  if (AREAS.includes(a)) return a + ', Lagos';
  return a;
}
const SLOTS = ['8 – 10 am', '10 – 12 pm', '12 – 2 pm', '2 – 4 pm', '4 – 6 pm', '6 – 8 pm'];
const STATUSES = ['new', 'assigned', 'onway', 'done', 'cancelled'];
const STATUS_LABELS = { new: 'Booked', assigned: 'Pro assigned', onway: 'Pro on the way', done: 'Job done', cancelled: 'Cancelled' };
const PAY = { after: 'Pay after the job', now: 'Pay in app' };

const DEFAULT_OFFERS = [
  { code: 'FIRST10', desc: '10% off your first booking', on: true },
  { code: 'HOME5K', desc: '₦5,000 off a deep clean', on: true },
  { code: 'COOLAIR', desc: 'Free gas check with any AC service', on: true }
];

const DEFAULT_PROS = [
  { id: 'yusuf', name: 'Yusuf A.', ini: 'YA', color: '#5A3FF0', trade: 'Plumbing & appliances', area: 'Lekki', rating: '4.9', available: true },
  { id: 'amara', name: 'Amara O.', ini: 'AO', color: '#11573F', trade: 'Assembly & carpentry', area: 'Ikeja', rating: '4.8', available: true },
  { id: 'chen', name: 'Chen L.', ini: 'CL', color: '#C2412D', trade: 'Painting', area: 'Victoria Island', rating: '4.7', available: true }
];

const DEFAULT_SETTINGS = {
  acceptBookings: true,
  smsCode: true,
  autoAssign: false,
  supportPhone: '+234 800 426 3394',
  areas: AREAS.slice()
};

/** Code alphabet: no 0/O, 1/I/L to avoid read-out mistakes */
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function randomInt(max) {
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (c && typeof c.getRandomValues === 'function') {
    const a = new Uint32Array(1);
    c.getRandomValues(a);
    return a[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/** New booking code like HD-7K3Q9 */
function generateCode() {
  let s = '';
  for (let i = 0; i < 5; i++) s += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return 'HD-' + s;
}

/** "hd 7k3q9" -> "HD-7K3Q9"; returns '' when it cannot be a code */
function normalizeCode(input) {
  const raw = String(input || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const body = raw.startsWith('HD') ? raw.slice(2) : raw;
  return /^[A-Z0-9]{5}$/.test(body) ? 'HD-' + body : '';
}

function digits(s) { return String(s || '').replace(/\D/g, ''); }

function formatNaira(n) {
  return '₦' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function serviceById(id) { return SERVICES.find((s) => s.id === id); }

/**
 * Apply admin overrides to the catalogue.
 * prices: { "plumbing.leak": 16000 } per job, hidden: { plumbing: true }
 */
function applyCatalog(prices, hidden) {
  const p = prices || {};
  const h = hidden || {};
  const price = (sid, j) => {
    const v = p[sid + '.' + j.id];
    return v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : j.price;
  };
  return SERVICES.map((s) => {
    const jobs = s.jobs.map((j) => ({ ...j, price: price(s.id, j) }));
    return { ...s, bg: COLORS[s.color][0], fg: COLORS[s.color][1], icon: ICONS[s.id], hidden: !!h[s.id], jobs, from: Math.min(...jobs.map((j) => j.price)) };
  });
}

/** Next 7 bookable days from `from` (default today), as { iso, dow, num, mon } */
function upcomingDays(count, from) {
  const out = [];
  const base = from ? new Date(from) : new Date();
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 0; i < (count || 7); i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    out.push({ iso, dow: i === 0 ? 'Today' : DOW[d.getDay()], num: d.getDate(), mon: MON[d.getMonth()] });
  }
  return out;
}

function formatDay(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return DOW[d.getDay()] + ' ' + d.getDate() + ' ' + MON[d.getMonth()];
}

/**
 * Check a new booking request. Returns { ok, errors, value } where value is the cleaned booking input.
 * `catalog` is the result of applyCatalog (so hidden services and live prices are respected).
 */
function validateBooking(input, catalog) {
  const errors = {};
  const b = input || {};
  const cat = catalog || applyCatalog();
  const svc = cat.find((s) => s.id === b.serviceId);
  if (!svc || svc.hidden) errors.serviceId = 'Choose a service.';
  const jobIds = Array.isArray(b.jobs) ? b.jobs.map(String) : [];
  const jobs = svc ? svc.jobs.filter((j) => jobIds.includes(j.id)) : [];
  if (svc && jobs.length === 0) errors.jobs = 'Pick at least one job.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(b.day || ''))) errors.day = 'Pick a day.';
  if (!SLOTS.includes(b.slot)) errors.slot = 'Pick an arrival window.';
  const name = String(b.name || '').trim().slice(0, 80);
  const street = String(b.street || '').trim().slice(0, 160);
  const area = String(b.area || '').trim().slice(0, 60);
  const notes = String(b.notes || '').trim().slice(0, 500);
  const phone = String(b.phone || '').trim().slice(0, 30);
  if (!name) errors.name = 'Add your name.';
  if (!street) errors.street = 'Add your street and building.';
  if (!area) errors.area = 'Add your area.';
  if (digits(phone).length < 10) errors.phone = 'Add a full phone number.';
  const pay = b.pay === 'now' ? 'now' : 'after';
  const offerCode = String(b.offerCode || '').trim().toUpperCase().slice(0, 20);
  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    value: ok ? {
      serviceId: svc.id,
      serviceLabel: svc.label,
      jobs: jobs.map((j) => ({ id: j.id, label: j.label, price: j.price })),
      total: jobs.reduce((t, j) => t + j.price, 0),
      day: b.day,
      slot: b.slot,
      name, street, area, notes, phone, pay, offerCode
    } : null
  };
}

/** Public view of a booking for the customer (hides internal fields) */
function publicBooking(b, pro) {
  if (!b) return null;
  return {
    code: b.code,
    status: b.status,
    statusLabel: STATUS_LABELS[b.status] || b.status,
    serviceId: b.serviceId,
    serviceLabel: b.serviceLabel,
    jobs: b.jobs,
    total: b.total,
    day: b.day,
    dayLabel: formatDay(b.day),
    slot: b.slot,
    street: b.street,
    area: b.area,
    name: b.name,
    pay: b.pay,
    rescheduled: !!b.rescheduled,
    pro: pro ? { name: pro.name, ini: pro.ini, color: pro.color, rating: pro.rating } : null,
    createdAt: b.createdAt
  };
}

const { CONTACT, PRIVACY } = require('./legal');

module.exports = {
  CONTACT, PRIVACY, areaLabel,
  BRAND, COLORS, ICONS, SERVICES, AREAS, SLOTS, STATUSES, STATUS_LABELS, PAY,
  DEFAULT_OFFERS, DEFAULT_PROS, DEFAULT_SETTINGS, CODE_ALPHABET,
  generateCode, normalizeCode, digits, formatNaira, serviceById, applyCatalog,
  upcomingDays, formatDay, validateBooking, publicBooking
};
