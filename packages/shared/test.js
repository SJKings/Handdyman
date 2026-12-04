'use strict';
// Quick checks for the shared rules and the memory store: `npm test` in packages/shared
const assert = require('node:assert/strict');
const s = require('./index');
const { createStore, last4Ok } = require('./store');

(async () => {
  assert.equal(s.normalizeCode('hd-7k3q9'), 'HD-7K3Q9');
  assert.equal(s.normalizeCode('7K3Q9'), 'HD-7K3Q9');
  assert.equal(s.normalizeCode('HD-12'), '');
  assert.match(s.generateCode(), /^HD-[A-Z0-9]{5}$/);
  assert.equal(s.formatNaira(15000), '₦15,000');

  const cat = s.applyCatalog({ 'plumbing.leak': 16000 }, { gardening: true });
  assert.equal(cat.find((x) => x.id === 'plumbing').jobs[0].price, 16000);
  assert.equal(cat.find((x) => x.id === 'gardening').hidden, true);

  const bad = s.validateBooking({ serviceId: 'plumbing', jobs: [] }, cat);
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.jobs && bad.errors.name && bad.errors.phone);
  const hidden = s.validateBooking({ serviceId: 'gardening', jobs: ['lawn'] }, cat);
  assert.ok(hidden.errors.serviceId);

  const good = s.validateBooking({ serviceId: 'plumbing', jobs: ['leak', 'tap'], day: '2026-12-08', slot: '10 – 12 pm', name: 'Ada', phone: '0803 123 4567', street: '1 Road', area: 'Yaba' }, cat);
  assert.equal(good.ok, true, JSON.stringify(good.errors));
  assert.equal(good.value.total, 28000);

  const store = createStore({ env: {} });
  assert.equal(store.kind, 'memory');
  const b = await store.createBooking(good.value, 'Website');
  assert.equal(b.status, 'new');
  assert.ok(last4Ok(b, '4567'));
  assert.ok(!last4Ok(b, '1111'));
  assert.equal((await store.getBooking(b.code.toLowerCase())).code, b.code);
  assert.ok((await store.listBookings({ q: 'ada' })).some((x) => x.code === b.code));
  const u = await store.updateBooking(b.code, { status: 'assigned', proId: 'yusuf' });
  assert.equal(u.status, 'assigned');
  assert.equal((await store.findByPhone('+234 803 123 4567')).length >= 1, true);
  const pro = await store.addPro({ name: 'Bola Ade', trade: 'Electrical', area: 'Ikeja' });
  assert.equal(pro.ini, 'BA');
  await store.setKv('prices', { 'plumbing.leak': 17000 });
  assert.equal((await store.getKv('prices'))['plumbing.leak'], 17000);
  console.log('shared: all checks passed');
})().catch((e) => { console.error(e); process.exit(1); });
