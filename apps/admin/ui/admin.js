/* Handdyman admin screens. Plain JS, no build step. All customer text is escaped before display. */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var toastEl = document.getElementById('toast');
  var SLOTS = ['8 – 10 am', '10 – 12 pm', '12 – 2 pm', '2 – 4 pm', '4 – 6 pm', '6 – 8 pm'];
  var STATUS = { new: 'New', assigned: 'Assigned', onway: 'On the way', done: 'Done', cancelled: 'Cancelled' };
  var FLOW = { new: ['assigned', 'Accept & assign pro'], assigned: ['onway', 'Mark pro on the way'], onway: ['done', 'Mark job done'], done: [null, 'Job completed'], cancelled: [null, 'Booking cancelled'] };
  var VIEWS = [
    ['bookings', 'Bookings', 'Bookings', '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>'],
    ['schedule', 'Schedule', 'Schedule', '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'],
    ['pros', 'Pros', 'Pros', '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'],
    ['services', 'Services & prices', 'Prices', '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>'],
    ['offers', 'Offers & codes', 'Offers', '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.41l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>'],
    ['settings', 'Settings', 'Settings', '<circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M1 12h4M19 12h4M4.2 19.8 7 17M17 7l2.8-2.8"/>']
  ];

  var S = {
    status: null, view: 'bookings', filter: 'all', q: '', selected: '', sheet: false,
    bookings: [], pros: [], applications: [], catalog: null, offers: [], settings: null, allAreas: [],
    phoneIn: false, nb: null, nbErr: {}, dirtyPrices: null, dirtyHidden: null
  };

  /* ---------------- helpers ---------------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function naira(n) { return '₦' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function icon(paths, size) { return '<svg width="' + (size || 20) + '" height="' + (size || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>'; }
  function fmtDay(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return esc(iso);
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
  }
  function isoIn(days) {
    var d = new Date(); d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function ago(iso) {
    var s = (Date.now() - new Date(iso).getTime()) / 1000;
    if (s < 90) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  }
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }
  function api(method, url, body) {
    var opt = { method: method, headers: { 'X-Handdyman': '1' }, credentials: 'same-origin' };
    if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
    return fetch(url, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (r.status === 401 && url.indexOf('/api/auth/') !== 0) { S.status.signedIn = false; render(); }
        if (!r.ok) { var e = new Error((d && (d.message && typeof d.message === 'string' ? d.message : d.message && d.message.message)) || 'Something went wrong.'); e.data = d; e.status = r.status; throw e; }
        return d;
      });
    });
  }
  function proById(id) { for (var i = 0; i < S.pros.length; i++) if (S.pros[i].id === id) return S.pros[i]; return null; }
  function count(st) { return S.bookings.filter(function (b) { return b.status === st; }).length; }

  /* ---------------- data ---------------- */
  function loadAll() {
    return Promise.all([
      api('GET', '/api/bookings'), api('GET', '/api/pros'), api('GET', '/api/catalog'),
      api('GET', '/api/offers'), api('GET', '/api/settings'), api('GET', '/api/applications')
    ]).then(function (r) {
      S.bookings = r[0]; S.pros = r[1]; S.catalog = r[2]; S.offers = r[3];
      S.settings = r[4].settings; S.allAreas = r[4].allAreas; S.applications = r[5];
      if (!S.selected && S.bookings.length) S.selected = S.bookings[0].code;
      render();
    }).catch(function (e) { if (e.status !== 401) toast(e.message); });
  }
  function refreshBookings() {
    return api('GET', '/api/bookings').then(function (b) { S.bookings = b; render(); });
  }

  /* ---------------- views ---------------- */
  function viewLogin() {
    var st = S.status;
    if (!st.configured) {
      return '<div class="login"><div class="login-card">' +
        '<span class="brand"><img src="/icon.svg" alt="">Handdyman Admin</span>' +
        '<h1>Create your admin password</h1>' +
        '<p>The admin password is set in Vercel, so only people with access to your Vercel project can create or change it.</p>' +
        '<ol><li>Open this project in Vercel.</li><li>Go to <b>Settings → Environment Variables</b>.</li><li>Add <code>ADMIN_PASSWORD</code> with your password (12+ characters).</li><li>Redeploy (Deployments → ⋯ → Redeploy).</li></ol>' +
        '<p>Then reload this page and sign in.</p>' +
        '<button class="btn block" data-act="reload">I have set it — reload</button></div></div>';
    }
    return '<div class="login"><form class="login-card" data-form="login">' +
      '<span class="brand"><img src="/icon.svg" alt="">Handdyman Admin</span>' +
      '<h1>Sign in</h1><p>Use the admin password set in Vercel (<code>ADMIN_PASSWORD</code>).</p>' +
      '<input class="in" type="password" name="password" autocomplete="current-password" placeholder="Admin password" aria-label="Admin password" required autofocus>' +
      '<span class="err" id="login-err" role="alert"></span>' +
      '<button class="btn block" type="submit">Sign in</button>' +
      '<p style="font-size:13px">Forgot it? Change <code>ADMIN_PASSWORD</code> in Vercel and redeploy.</p></form></div>';
  }

  function viewShell(inner, title, sub, tools) {
    var nav = VIEWS.map(function (v) {
      var badge = v[0] === 'bookings' && count('new') ? '<span class="count">' + count('new') + '</span>' : (v[0] === 'pros' && S.applications.length ? '<span class="count">' + S.applications.length + '</span>' : '');
      return '<button data-act="view" data-v="' + v[0] + '"' + (S.view === v[0] ? ' aria-current="page"' : '') + '>' + icon(v[3]) + '<span class="full">' + esc(v[1]) + '</span><span class="short">' + esc(v[2]) + '</span>' + badge + '</button>';
    }).join('');
    var demo = S.status.store === 'memory';
    var banners = '';
    if (demo) banners += '<div class="banner">Demo data: no database is connected, so changes reset when the server restarts. In Vercel, open Storage → Create Database (Neon Postgres) and connect it to both the website and admin projects.</div>';
    if (S.status.weakPassword) banners += '<div class="banner">Your admin password is short. Use 12+ characters: change <b>ADMIN_PASSWORD</b> in Vercel and redeploy.</div>';
    return '<div class="shell"><aside class="side"><span class="brand"><span style="display:flex;align-items:center;gap:10px"><img src="/icon.svg" alt="" width="40" height="40">Handdyman</span><button class="mobile-out" data-act="logout">Sign out</button></span>' +
      '<nav class="nav" aria-label="Admin">' + nav + '</nav>' +
      '<div class="side-foot"><div class="live"><span><i class="dot' + (demo ? ' warn' : '') + '"></i>' + (demo ? 'Demo mode' : 'Receiving bookings') + '</span><small>' + (demo ? 'Connect a database in Vercel to go live.' : 'App and website bookings arrive here.') + '</small></div>' +
      '<button class="signout" data-act="logout">Sign out</button></div></aside>' +
      '<main class="main"><div class="head"><div><h1>' + esc(title) + '</h1><small>' + esc(sub || '') + '</small></div>' + (tools || '') + '</div>' + banners + inner + '</main></div>';
  }

  function badge(st) { return '<span class="badge s-' + esc(st) + '">' + esc(STATUS[st] || st) + '</span>'; }

  function viewBookings() {
    var q = S.q.trim().toLowerCase();
    var qd = q.replace(/\D/g, '');
    var list = S.bookings.filter(function (b) {
      if (S.filter !== 'all' && b.status !== S.filter) return false;
      if (!q) return true;
      return b.code.toLowerCase().indexOf(q) >= 0 || b.name.toLowerCase().indexOf(q) >= 0 || b.area.toLowerCase().indexOf(q) >= 0 || (qd.length >= 3 && (b.phoneDigits || '').indexOf(qd) >= 0);
    });
    var tools = '<div class="tools"><label class="search">' + icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', 18) +
      '<span class="sr" hidden>Search bookings</span><input data-input="q" value="' + esc(S.q) + '" placeholder="Search code, name, area or phone" aria-label="Search bookings"></label>' +
      '<button class="btn" data-act="phonein" aria-expanded="' + S.phoneIn + '">' + icon('<path d="M12 5v14M5 12h14"/>', 18) + 'Phone-in booking</button>' +
      '<button class="btn line" data-act="refresh" aria-label="Refresh">' + icon('<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', 18) + '</button></div>';
    var stats = '<div class="stats">' + [['new', 'New — needs a pro', '#5A3FF0'], ['assigned', 'Assigned', '#2453C4'], ['onway', 'On the way', '#F5A524'], ['done', 'Done', '#2ED18A']].map(function (k) {
      return '<div class="stat"><span><i class="dot" style="background:' + k[2] + '"></i>' + k[1] + '</span><strong>' + count(k[0]) + '</strong></div>';
    }).join('') + '</div>';
    var tabs = '<div class="tabs" role="tablist" aria-label="Filter bookings">' + [['all', 'All']].concat(Object.keys(STATUS).map(function (k) { return [k, STATUS[k]]; })).map(function (t) {
      var n = t[0] === 'all' ? S.bookings.length : count(t[0]);
      return '<button class="tab" role="tab" data-act="filter" data-v="' + t[0] + '" aria-selected="' + (S.filter === t[0]) + '">' + t[1] + ' <b>' + n + '</b></button>';
    }).join('') + '</div>';
    var empty = '<div class="empty">' + (q ? 'No bookings match “' + esc(S.q.trim()) + '”.' : (S.bookings.length ? 'No bookings with this status.' : 'No bookings yet. New app and website bookings appear here.')) + '</div>';
    var rows = list.map(function (b) {
      var p = proById(b.proId);
      return '<tr class="' + (b.code === S.selected ? 'picked' : '') + '"><td><button class="code-btn" data-act="pick" data-v="' + esc(b.code) + '">' + esc(b.code) + '</button></td>' +
        '<td><span class="who"><b>' + esc(b.name) + '</b><small>' + esc(b.phone) + '</small></span></td>' +
        '<td>' + esc(b.serviceLabel) + '<br><small style="color:#4D5E58">' + esc(b.jobs.map(function (j) { return j.label; }).join(', ')) + '</small></td>' +
        '<td style="white-space:nowrap">' + fmtDay(b.day) + '<br><small style="color:#4D5E58">' + esc(b.slot) + '</small></td>' +
        '<td class="' + (p ? '' : 'unassigned') + '">' + (p ? esc(p.name) : 'Unassigned') + '</td>' +
        '<td>' + badge(b.status) + '</td></tr>';
    }).join('');
    var table = '<div class="table"><table><thead><tr><th>Code</th><th>Customer</th><th>Service</th><th>When</th><th>Pro</th><th>Status</th></tr></thead><tbody>' + rows + '</tbody></table>' + (list.length ? '' : empty) + '</div>';
    var cards = '<div class="cards">' + list.map(function (b) {
      var p = proById(b.proId);
      return '<button class="bcard' + (b.code === S.selected ? ' picked' : '') + '" data-act="pick" data-v="' + esc(b.code) + '"><span class="bcard-top"><b>' + esc(b.code) + '</b>' + badge(b.status) + '</span>' +
        '<span><b>' + esc(b.name) + '</b> · ' + esc(b.serviceLabel) + '</span><small>' + fmtDay(b.day) + ', ' + esc(b.slot) + ' · ' + esc(b.area) + ' · ' + (p ? esc(p.name) : '<span class="unassigned">Unassigned</span>') + '</small></button>';
    }).join('') + (list.length ? '' : empty) + '</div>';
    return viewShell((S.phoneIn ? viewPhoneIn() : '') + stats + tabs + '<div class="split">' + table + cards + viewDetail() + '</div>', 'Bookings', new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }), tools);
  }

  function viewDetail() {
    var b = null;
    for (var i = 0; i < S.bookings.length; i++) if (S.bookings[i].code === S.selected) b = S.bookings[i];
    if (!b) return '<div class="backdrop"></div><section class="detail"><div class="empty">Select a booking to see its details.</div></section>';
    var p = proById(b.proId);
    var next = FLOW[b.status];
    var pros = S.pros.map(function (x) {
      return '<button class="pro-chip" data-act="assign" data-v="' + esc(x.id) + '" aria-pressed="' + (x.id === b.proId) + '"' + (x.available ? '' : ' title="Off today"') + '><span class="av" style="background:' + esc(x.color) + '">' + esc(x.ini) + '</span>' + esc(x.name) + (x.available ? '' : ' (off)') + '</button>';
    }).join('') || '<span style="font-size:14px;color:#4D5E58">No pros yet. Add them under Pros.</span>';
    var reschedule = '<div class="grid-form"><select class="sel" data-input="rday" aria-label="Day">' + [0, 1, 2, 3, 4, 5, 6, 7].map(function (d) { var iso = isoIn(d); return '<option value="' + iso + '"' + (iso === b.day ? ' selected' : '') + '>' + fmtDay(iso) + '</option>'; }).join('') +
      '</select><select class="sel" data-input="rslot" aria-label="Arrival window">' + SLOTS.map(function (s) { return '<option' + (s === b.slot ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></div>';
    return '<div class="backdrop' + (S.sheet ? ' open' : '') + '" data-act="closesheet"></div>' +
      '<section class="detail' + (S.sheet ? ' open' : '') + '" aria-label="Booking details">' +
      '<div class="detail-top"><div><span class="label">Booking</span><br><strong>' + esc(b.code) + '</strong></div><span style="display:flex;gap:8px;align-items:center">' + badge(b.status) +
      '<button class="close-sheet" data-act="closesheet" aria-label="Close details">' + icon('<path d="M18 6 6 18M6 6l12 12"/>', 18) + '</button></span></div>' +
      '<small style="color:#4D5E58;margin-top:-8px">Received ' + ago(b.createdAt) + ' · via ' + esc(b.source) + (b.rescheduled ? ' · rescheduled by customer' : '') + '</small>' +
      '<div class="kv"><div><span>Customer</span><b>' + esc(b.name) + '</b></div>' +
      '<div><span>Phone</span><b><a href="tel:' + esc(b.phone.replace(/[^\d+]/g, '')) + '" style="color:#11573F">' + esc(b.phone) + '</a></b></div>' +
      '<div><span>Service</span><b>' + esc(b.serviceLabel) + ' · ' + esc(b.jobs.map(function (j) { return j.label; }).join(', ')) + '</b></div>' +
      '<div><span>When</span><b>' + fmtDay(b.day) + ', ' + esc(b.slot) + '</b></div>' +
      '<div><span>Address</span><b>' + esc(b.street) + ', ' + esc(b.area) + '</b></div>' +
      '<div><span>Estimate</span><b>from ' + naira(b.total) + ' · ' + (b.pay === 'now' ? 'Pay in app' : 'Pay after job') + '</b></div>' +
      (b.offerCode ? '<div><span>Offer</span><b>' + esc(b.offerCode) + '</b></div>' : '') +
      (b.notes ? '<div><span>Notes</span><b>' + esc(b.notes) + '</b></div>' : '') + '</div>' +
      '<span class="label">Assign a pro</span><div class="pros">' + pros + '</div>' +
      '<span class="label">Move the visit</span>' + reschedule +
      '<div class="actions">' +
      '<button class="btn wide" data-act="next"' + (next[0] ? '' : ' disabled') + '>' + next[1] + '</button>' +
      '<button class="btn line" data-act="move">Save new time</button>' +
      '<a class="btn line" href="sms:' + esc(b.phone.replace(/[^\d+]/g, '')) + '?body=' + encodeURIComponent('Handdyman: your booking ' + b.code + (p ? ' — ' + p.name + ' is your pro' : '') + '.') + '">Text customer</a>' +
      '<button class="btn danger wide" data-act="cancel"' + (b.status === 'cancelled' || b.status === 'done' ? ' disabled' : '') + '>Cancel booking</button></div></section>';
  }

  function viewPhoneIn() {
    var cat = S.catalog ? S.catalog.services.filter(function (s) { return !s.hidden; }) : [];
    var nb = S.nb;
    var svc = cat.filter(function (s) { return s.id === nb.serviceId; })[0] || cat[0];
    var e = S.nbErr;
    function f(name, ph, type) { return '<input class="in" data-nb="' + name + '" value="' + esc(nb[name]) + '" placeholder="' + ph + '" aria-label="' + ph + '"' + (type ? ' type="' + type + '"' : '') + (e[name] ? ' aria-invalid="true"' : '') + '>'; }
    return '<form class="panel" data-form="phonein" aria-label="New phone-in booking"><h2>New phone-in booking</h2>' +
      '<div class="grid-form">' + f('name', 'Customer name') + f('phone', 'Phone number', 'tel') +
      '<select class="sel" data-nb="serviceId" aria-label="Service">' + cat.map(function (s) { return '<option value="' + s.id + '"' + (svc && s.id === svc.id ? ' selected' : '') + '>' + esc(s.label) + '</option>'; }).join('') + '</select>' +
      '<select class="sel" data-nb="job" aria-label="Job">' + (svc ? svc.jobs.map(function (j) { return '<option value="' + j.id + '"' + (j.id === nb.job ? ' selected' : '') + '>' + esc(j.label) + ' — from ' + naira(j.price) + '</option>'; }).join('') : '') + '</select>' +
      '<select class="sel" data-nb="day" aria-label="Day">' + [0, 1, 2, 3, 4, 5, 6].map(function (d) { var iso = isoIn(d); return '<option value="' + iso + '"' + (iso === nb.day ? ' selected' : '') + '>' + fmtDay(iso) + '</option>'; }).join('') + '</select>' +
      '<select class="sel" data-nb="slot" aria-label="Arrival window">' + SLOTS.map(function (s) { return '<option' + (s === nb.slot ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select>' +
      f('street', 'Street & building') +
      '<select class="sel" data-nb="area" aria-label="Area">' + (S.settings ? S.settings.areas : []).map(function (a) { return '<option' + (a === nb.area ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>' +
      '</div><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><button class="btn" type="submit">Create booking</button><button class="btn line" type="button" data-act="phonein">Close</button>' +
      (Object.keys(e).length ? '<span class="err" role="alert">' + esc(Object.keys(e).map(function (k) { return e[k]; }).join(' ')) + '</span>' : '') + '</div></form>';
  }

  function viewSchedule() {
    var active = S.bookings.filter(function (b) { return b.status !== 'cancelled' && b.status !== 'done' && b.day >= isoIn(0); });
    var days = [];
    active.forEach(function (b) { if (days.indexOf(b.day) < 0) days.push(b.day); });
    days.sort();
    var lanesFor = function (day) {
      var lanes = S.pros.map(function (p) { return { id: p.id, name: p.name, ini: p.ini, color: p.color }; }).concat([{ id: '', name: 'Unassigned', ini: '?', color: '#9AA8A3' }]);
      return '<div class="lanes">' + lanes.map(function (l) {
        var jobs = active.filter(function (b) { return b.day === day && (b.proId || '') === l.id; }).sort(function (a, b) { return SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot); });
        return '<div class="lane"><div class="lane-head"><span class="av" style="background:' + esc(l.color) + '">' + esc(l.ini) + '</span><b>' + esc(l.name) + '</b><small>' + jobs.length + (jobs.length === 1 ? ' job' : ' jobs') + '</small></div>' +
          (jobs.map(function (b) { return '<button class="job" data-act="open" data-v="' + esc(b.code) + '"><b>' + esc(b.slot) + ' · ' + esc(b.code) + '</b><small>' + esc(b.serviceLabel) + ' · ' + esc(b.name) + ' · ' + esc(b.area) + '</small></button>'; }).join('') || '<small style="color:#4D5E58">Nothing booked.</small>') + '</div>';
      }).join('') + '</div>';
    };
    var inner = days.length ? days.map(function (d) { return '<h2 style="margin:8px 0 0;font-size:18px">' + fmtDay(d) + (d === isoIn(0) ? ' · today' : '') + '</h2>' + lanesFor(d); }).join('') : '<div class="panel"><div class="empty">No upcoming jobs.</div></div>';
    return viewShell(inner, 'Schedule', 'Upcoming jobs by pro');
  }

  function viewPros() {
    var rows = S.pros.map(function (p) {
      var jobs = S.bookings.filter(function (b) { return b.proId === p.id && b.status !== 'cancelled' && b.status !== 'done'; }).length;
      return '<div class="list-row"><span class="av big" style="background:' + esc(p.color) + '">' + esc(p.ini) + '</span><span class="grow"><b>' + esc(p.name) + '</b><small>' + esc(p.trade) + ' · ' + esc(p.area) + ' · ★ ' + esc(p.rating) + ' · ' + jobs + ' open job' + (jobs === 1 ? '' : 's') + '</small></span>' +
        '<button class="toggle ' + (p.available ? 'on' : 'off') + '" data-act="proavail" data-v="' + esc(p.id) + '" aria-pressed="' + p.available + '">' + (p.available ? 'Available' : 'Off today') + '</button>' +
        '<button class="btn danger small" data-act="prodel" data-v="' + esc(p.id) + '">Remove</button></div>';
    }).join('') || '<div class="empty">No pros yet. Add your first one below.</div>';
    var apps = S.applications.map(function (a) {
      return '<div class="list-row"><span class="grow"><b>' + esc(a.name) + '</b><small>' + esc(a.trade) + ' · ' + esc(a.area) + ' · ' + esc(a.phone) + ' · ' + ago(a.createdAt) + '</small></span>' +
        '<button class="btn small" data-act="approve" data-v="' + esc(a.id) + '">Add as pro</button></div>';
    }).join('');
    var inner = '<div class="panel"><h2>Your pros</h2>' + rows + '</div>' +
      '<form class="panel" data-form="addpro"><h2>Add a pro</h2><div class="grid-form"><input class="in" name="name" placeholder="Name" aria-label="Pro name" required><input class="in" name="trade" placeholder="Trade, e.g. Electrical" aria-label="Trade"><input class="in" name="area" placeholder="Area, e.g. Yaba" aria-label="Area"><button class="btn" type="submit">Add pro</button></div></form>' +
      (apps ? '<div class="panel"><h2>Applications from the website</h2>' + apps + '</div>' : '');
    return viewShell(inner, 'Pros', S.pros.length + ' pro' + (S.pros.length === 1 ? '' : 's'));
  }

  function viewServices() {
    if (!S.catalog) return viewShell('<div class="boot">Loading…</div>', 'Services & prices');
    if (!S.dirtyPrices) S.dirtyPrices = {};
    if (!S.dirtyHidden) S.dirtyHidden = S.catalog.services.reduce(function (h, s) { if (s.hidden) h[s.id] = true; return h; }, {});
    var prices = S.dirtyPrices, hidden = S.dirtyHidden;
    var inner = S.catalog.services.map(function (s) {
      var off = !!hidden[s.id];
      return '<div class="panel"><div class="svc-title"><strong>' + esc(s.label) + '</strong><button class="toggle ' + (off ? 'off' : 'on') + '" data-act="svchide" data-v="' + s.id + '" aria-pressed="' + !off + '">' + (off ? 'Hidden' : 'Live') + '</button></div>' +
        s.jobs.map(function (j) {
          var key = s.id + '.' + j.id;
          return '<div class="list-row"><span class="grow"><b>' + esc(j.label) + '</b><small>' + esc(j.sub) + '</small></span><label class="price">from ₦<input class="in" data-price="' + key + '" inputmode="numeric" value="' + esc(prices[key] != null ? prices[key] : j.price) + '" aria-label="' + esc(s.label + ' ' + j.label) + ' starting price"></label></div>';
        }).join('') + '</div>';
    }).join('');
    var tools = '<div class="tools"><button class="btn" data-act="saveprices">Save prices</button></div>';
    return viewShell(inner, 'Services & prices', 'Starting prices shown in the app and on the website', tools);
  }

  function viewOffers() {
    var rows = S.offers.map(function (o, i) {
      return '<div class="list-row"><span class="offer-code">' + esc(o.code) + '</span><span class="grow"><b>' + esc(o.desc) + '</b></span>' +
        '<button class="toggle ' + (o.on ? 'on' : 'off') + '" data-act="offeron" data-v="' + i + '" aria-pressed="' + o.on + '">' + (o.on ? 'Active' : 'Paused') + '</button>' +
        '<button class="btn danger small" data-act="offerdel" data-v="' + i + '">Delete</button></div>';
    }).join('') || '<div class="empty">No offer codes.</div>';
    var inner = '<div class="panel"><h2>Offer codes</h2>' + rows + '</div>' +
      '<form class="panel" data-form="addoffer"><h2>New offer code</h2><div class="grid-form"><input class="in" name="code" placeholder="CODE (4+ letters)" aria-label="Code" required style="text-transform:uppercase"><input class="in" name="desc" placeholder="e.g. ₦2,000 off cleaning" aria-label="What it gives" required><button class="btn" type="submit">Create code</button></div></form>';
    return viewShell(inner, 'Offers & codes', 'Customers can enter active codes when booking');
  }

  function viewSettings() {
    var st = S.settings;
    if (!st) return viewShell('<div class="boot">Loading…</div>', 'Settings');
    var sw = [['acceptBookings', 'Accept new bookings', 'Turn off to pause bookings from the app and website'], ['smsCode', 'Text the booking code to customers', 'Needs an SMS provider connected to the website API'], ['autoAssign', 'Auto-assign a pro', 'New bookings go to an available pro in the same area']].map(function (t) {
      return '<div class="switch-row"><span><b>' + t[1] + '</b><small>' + t[2] + '</small></span><button class="switch" role="switch" aria-checked="' + !!st[t[0]] + '" aria-label="' + t[1] + '" data-act="switch" data-v="' + t[0] + '"><i></i></button></div>';
    }).join('');
    var areas = S.allAreas.concat(st.areas.filter(function (a) { return S.allAreas.indexOf(a) < 0; })).map(function (a) {
      var on = st.areas.indexOf(a) >= 0;
      return '<button class="chip" data-act="area" data-v="' + esc(a) + '" aria-pressed="' + on + '">' + esc(a) + '</button>';
    }).join('');
    var inner = '<div class="panel">' + sw + '</div>' +
      '<div class="panel"><h2>Service areas</h2><div class="chips">' + areas + '</div></div>' +
      '<form class="panel" data-form="settings"><h2>Support phone</h2><div class="grid-form"><input class="in" name="supportPhone" type="tel" value="' + esc(st.supportPhone) + '" aria-label="Support phone"><button class="btn" type="submit">Save</button></div></form>' +
      '<div class="panel"><h2>Admin password</h2><p style="margin:0;color:#4D5E58;font-size:14px;line-height:1.6">The password is the <b>ADMIN_PASSWORD</b> environment variable of this project in Vercel. To change it: Vercel → Settings → Environment Variables → edit <b>ADMIN_PASSWORD</b> → Redeploy. Changing it signs everyone out.</p></div>';
    return viewShell(inner, 'Settings', 'Applies to the app and the website');
  }

  /* ---------------- render ---------------- */
  function render() {
    var active = document.activeElement;
    var focusKey = active && (active.getAttribute('data-input') || active.getAttribute('data-nb') || active.getAttribute('data-price'));
    var caret = active && active.selectionStart;
    if (!S.status) { app.innerHTML = '<div class="boot">Loading…</div>'; return; }
    if (!S.status.signedIn) { app.innerHTML = viewLogin(); return; }
    var v = { bookings: viewBookings, schedule: viewSchedule, pros: viewPros, services: viewServices, offers: viewOffers, settings: viewSettings }[S.view];
    app.innerHTML = v();
    if (focusKey) {
      var el = app.querySelector('[data-input="' + focusKey + '"],[data-nb="' + focusKey + '"],[data-price="' + focusKey + '"]');
      if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) { /* select */ } }
    }
  }

  function newDraft() {
    var cat = S.catalog ? S.catalog.services.filter(function (s) { return !s.hidden; }) : [];
    return { name: '', phone: '', serviceId: cat[0] ? cat[0].id : '', job: cat[0] ? cat[0].jobs[0].id : '', day: isoIn(0), slot: SLOTS[1], street: '', area: S.settings ? S.settings.areas[0] : '' };
  }

  function selectedBooking() { for (var i = 0; i < S.bookings.length; i++) if (S.bookings[i].code === S.selected) return S.bookings[i]; return null; }
  function patchBooking(code, body, msg) {
    return api('PATCH', '/api/bookings/' + encodeURIComponent(code), body).then(function (b) {
      S.bookings = S.bookings.map(function (x) { return x.code === b.code ? b : x; });
      render(); if (msg) toast(msg);
    }).catch(function (e) { toast(e.message); });
  }

  /* ---------------- events ---------------- */
  app.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act'), v = t.getAttribute('data-v');
    var b = selectedBooking();
    switch (act) {
      case 'reload': location.reload(); break;
      case 'logout': api('POST', '/api/auth/logout', {}).then(function () { S.status.signedIn = false; render(); }); break;
      case 'view': S.view = v; S.sheet = false; if (v === 'services' && S.catalog) { S.dirtyPrices = {}; S.dirtyHidden = Object.assign({}, S.catalog.services.reduce(function (h, s) { if (s.hidden) h[s.id] = true; return h; }, {})); } render(); window.scrollTo(0, 0); break;
      case 'refresh': refreshBookings().then(function () { toast('Bookings refreshed'); }); break;
      case 'filter': S.filter = v; render(); break;
      case 'pick': S.selected = v; S.sheet = true; render(); break;
      case 'open': S.view = 'bookings'; S.filter = 'all'; S.selected = v; S.sheet = true; render(); break;
      case 'closesheet': S.sheet = false; render(); break;
      case 'phonein': S.phoneIn = !S.phoneIn; S.nb = newDraft(); S.nbErr = {}; render(); break;
      case 'assign':
        if (b) patchBooking(b.code, { proId: v, status: b.status === 'new' ? 'assigned' : b.status }, (proById(v) || {}).name + ' assigned to ' + b.code);
        break;
      case 'next':
        if (b && FLOW[b.status][0]) {
          var body = { status: FLOW[b.status][0] };
          if (!b.proId && S.pros[0]) body.proId = (S.pros.filter(function (p) { return p.available; })[0] || S.pros[0]).id;
          patchBooking(b.code, body, b.code + ': ' + STATUS[body.status]);
        }
        break;
      case 'move':
        if (b) {
          var d = app.querySelector('[data-input="rday"]').value, s = app.querySelector('[data-input="rslot"]').value;
          patchBooking(b.code, { day: d, slot: s }, b.code + ' moved to ' + fmtDay(d) + ', ' + s);
        }
        break;
      case 'cancel':
        if (b && confirm('Cancel booking ' + b.code + '?')) patchBooking(b.code, { status: 'cancelled' }, b.code + ' cancelled');
        break;
      case 'proavail':
        var p = proById(v);
        if (p) api('PATCH', '/api/pros/' + encodeURIComponent(v), { available: !p.available }).then(function (np) { S.pros = S.pros.map(function (x) { return x.id === np.id ? np : x; }); render(); }).catch(function (e) { toast(e.message); });
        break;
      case 'prodel':
        var pd = proById(v);
        if (pd && confirm('Remove ' + pd.name + '? Their open bookings become unassigned.')) api('DELETE', '/api/pros/' + encodeURIComponent(v)).then(function () { toast(pd.name + ' removed'); return loadAll(); }).catch(function (e) { toast(e.message); });
        break;
      case 'approve':
        var a = S.applications.filter(function (x) { return x.id === v; })[0];
        if (a) api('POST', '/api/pros', { name: a.name, trade: a.trade, area: a.area }).then(function (np) { S.pros.push(np); toast(np.name + ' added as a pro'); render(); }).catch(function (e) { toast(e.message); });
        break;
      case 'svchide': S.dirtyHidden[v] = !S.dirtyHidden[v]; render(); break;
      case 'saveprices':
        app.querySelectorAll('[data-price]').forEach(function (el) { S.dirtyPrices[el.getAttribute('data-price')] = el.value.replace(/\D/g, ''); });
        var send = {};
        Object.keys(S.dirtyPrices).forEach(function (k) { if (S.dirtyPrices[k]) send[k] = Number(S.dirtyPrices[k]); });
        S.catalog.services.forEach(function (s) { s.jobs.forEach(function (j) { var k = s.id + '.' + j.id; if (send[k] == null) send[k] = j.price; }); });
        api('PUT', '/api/catalog', { prices: send, hidden: S.dirtyHidden }).then(function (c) { S.catalog = c; S.dirtyPrices = {}; render(); toast('Prices saved · live in the app and website'); }).catch(function (e) { toast(e.message); });
        break;
      case 'offeron':
        var list = S.offers.map(function (o, i) { return i === +v ? Object.assign({}, o, { on: !o.on }) : o; });
        api('PUT', '/api/offers', { offers: list }).then(function (o) { S.offers = o; render(); }).catch(function (e) { toast(e.message); });
        break;
      case 'offerdel':
        var gone = S.offers[+v];
        api('PUT', '/api/offers', { offers: S.offers.filter(function (o, i) { return i !== +v; }) }).then(function (o) { S.offers = o; render(); toast(gone.code + ' deleted'); }).catch(function (e) { toast(e.message); });
        break;
      case 'switch':
        var patch = {}; patch[v] = !S.settings[v];
        api('PUT', '/api/settings', patch).then(function (r) { S.settings = r.settings; render(); toast('Saved'); }).catch(function (e) { toast(e.message); });
        break;
      case 'area':
        var areas = S.settings.areas.indexOf(v) >= 0 ? S.settings.areas.filter(function (x) { return x !== v; }) : S.settings.areas.concat([v]);
        if (!areas.length) { toast('Keep at least one area'); break; }
        api('PUT', '/api/settings', { areas: areas }).then(function (r) { S.settings = r.settings; render(); }).catch(function (e) { toast(e.message); });
        break;
    }
  });

  app.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.getAttribute('data-input') === 'q') { S.q = t.value; render(); }
    else if (t.hasAttribute('data-nb') && t.tagName === 'INPUT') { S.nb[t.getAttribute('data-nb')] = t.value; delete S.nbErr[t.getAttribute('data-nb')]; }
    else if (t.hasAttribute('data-price')) { S.dirtyPrices[t.getAttribute('data-price')] = t.value.replace(/\D/g, ''); }
  });

  app.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.hasAttribute('data-nb') && t.tagName === 'SELECT') {
      var k = t.getAttribute('data-nb');
      S.nb[k] = t.value;
      if (k === 'serviceId') { var s = S.catalog.services.filter(function (x) { return x.id === t.value; })[0]; S.nb.job = s ? s.jobs[0].id : ''; render(); }
    }
  });

  app.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = ev.target, kind = form.getAttribute('data-form');
    var data = {};
    new FormData(form).forEach(function (val, key) { data[key] = String(val); });
    if (kind === 'login') {
      var err = document.getElementById('login-err');
      api('POST', '/api/auth/login', { password: data.password }).then(function () {
        S.status.signedIn = true; render(); loadAll();
      }).catch(function (e) { err.textContent = e.message; });
    } else if (kind === 'phonein') {
      var nb = S.nb;
      api('POST', '/api/bookings', { name: nb.name, phone: nb.phone, serviceId: nb.serviceId, jobs: [nb.job], day: nb.day, slot: nb.slot, street: nb.street, area: nb.area }).then(function (b) {
        S.bookings.unshift(b); S.selected = b.code; S.filter = 'all'; S.phoneIn = false; render();
        toast(b.code + ' created — read the code to the customer');
      }).catch(function (e) { S.nbErr = (e.data && e.data.errors) || { form: e.message }; render(); });
    } else if (kind === 'addpro') {
      api('POST', '/api/pros', data).then(function (p) { S.pros.push(p); render(); toast(p.name + ' added'); }).catch(function (e) { toast(e.message); });
    } else if (kind === 'addoffer') {
      var code = (data.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length < 4) { toast('Use 4 or more letters or numbers'); return; }
      if (S.offers.some(function (o) { return o.code === code; })) { toast(code + ' already exists'); return; }
      api('PUT', '/api/offers', { offers: S.offers.concat([{ code: code, desc: data.desc, on: true }]) }).then(function (o) { S.offers = o; render(); toast(code + ' created'); }).catch(function (e) { toast(e.message); });
    } else if (kind === 'settings') {
      api('PUT', '/api/settings', { supportPhone: data.supportPhone }).then(function (r) { S.settings = r.settings; render(); toast('Support phone saved'); }).catch(function (e) { toast(e.message); });
    }
  });

  /* ---------------- start ---------------- */
  api('GET', '/api/auth/status').then(function (st) {
    S.status = st; render();
    if (st.signedIn) loadAll();
  }).catch(function () { app.innerHTML = '<div class="boot">Could not reach the admin server.</div>'; });
  setInterval(function () { if (S.status && S.status.signedIn && S.view === 'bookings' && !document.hidden && !S.phoneIn) refreshBookings(); }, 30000);
})();
