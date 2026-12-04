// Starts the built admin on a spare port and checks sign-in and the main API routes.
// Usage: npm run build && npm test
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');

const PORT = 3999;
const BASE = `http://127.0.0.1:${PORT}`;
const H = { 'Content-Type': 'application/json', 'X-Handdyman': '1' };

async function main() {
  const proc = spawn(process.execPath, [path.join(__dirname, '..', 'dist', 'main.js')], {
    env: { ...process.env, PORT: String(PORT), ADMIN_PASSWORD: 'test-password-123', DATABASE_URL: '' }, stdio: 'inherit'
  });
  try {
    for (let i = 0; i < 50; i++) {
      try { await fetch(BASE + '/api/auth/status'); break; } catch { await new Promise((r) => setTimeout(r, 100)); }
    }
    let r = await fetch(BASE + '/api/auth/status');
    assert.deepEqual((await r.json()).signedIn, false);
    assert.equal((await fetch(BASE + '/api/bookings')).status, 401, 'bookings need sign-in');
    assert.equal((await fetch(BASE + '/')).status, 200, 'admin page served');

    r = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ password: 'nope' }) });
    assert.equal(r.status, 401, 'wrong password refused');
    r = await fetch(BASE + '/api/auth/login', { method: 'POST', headers: H, body: JSON.stringify({ password: 'test-password-123' }) });
    assert.equal(r.status, 200, 'right password accepted');
    const cookie = r.headers.get('set-cookie').split(';')[0];
    const A = { ...H, cookie };

    const list = await (await fetch(BASE + '/api/bookings', { headers: A })).json();
    assert.ok(list.length > 0, 'demo bookings listed');
    r = await fetch(BASE + '/api/bookings/HD-7K3Q9', { method: 'PATCH', headers: { cookie, 'Content-Type': 'application/json' }, body: '{"status":"done"}' });
    assert.equal(r.status, 403, 'changes need the custom header');
    r = await fetch(BASE + '/api/bookings/HD-7K3Q9', { method: 'PATCH', headers: A, body: '{"status":"done"}' });
    assert.equal((await r.json()).status, 'done');

    const today = new Date().toISOString().slice(0, 10);
    r = await fetch(BASE + '/api/bookings', { method: 'POST', headers: A, body: JSON.stringify({ name: 'Phone Caller', phone: '08031112222', serviceId: 'electrical', jobs: ['fan'], day: today, slot: '2 – 4 pm', street: '9 Road', area: 'Yaba' }) });
    const nb = await r.json();
    assert.match(nb.code, /^HD-/);
    assert.equal(nb.source, 'Phone');

    r = await fetch(BASE + '/api/pros', { method: 'POST', headers: A, body: '{"name":"Tunde B","trade":"Electrical","area":"Yaba"}' });
    const pro = await r.json();
    r = await fetch(BASE + '/api/bookings/' + nb.code, { method: 'PATCH', headers: A, body: JSON.stringify({ proId: pro.id, status: 'assigned' }) });
    assert.equal((await r.json()).proId, pro.id);

    r = await fetch(BASE + '/api/catalog', { method: 'PUT', headers: A, body: '{"prices":{"plumbing.leak":16500},"hidden":{"gardening":true}}' });
    const cat = await r.json();
    assert.equal(cat.services.find((s) => s.id === 'plumbing').jobs[0].price, 16500);
    assert.equal(cat.services.find((s) => s.id === 'gardening').hidden, true);

    r = await fetch(BASE + '/api/offers', { method: 'PUT', headers: A, body: '{"offers":[{"code":"rain-day","desc":"Rainy day 5%","on":true}]}' });
    assert.equal((await r.json())[0].code, 'RAINDAY');

    r = await fetch(BASE + '/api/settings', { method: 'PUT', headers: A, body: '{"autoAssign":true,"supportPhone":"+234 800 000 1111"}' });
    assert.equal((await r.json()).settings.autoAssign, true);

    r = await fetch(BASE + '/api/auth/logout', { method: 'POST', headers: A });
    assert.equal(r.status, 200);
    console.log('admin: all checks passed');
  } finally {
    proc.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
