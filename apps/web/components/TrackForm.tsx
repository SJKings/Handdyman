'use client';
import { useState } from 'react';
import { formatNaira, normalizeCode, SLOTS, upcomingDays, type PublicBooking } from '@handdyman/shared';

const BADGE: Record<string, [string, string]> = {
  new: ['#EEEAFF', '#4A2FD6'], assigned: ['#E5EEFF', '#1F48B0'], onway: ['#FFF1DB', '#7A4300'],
  done: ['#E2F7EC', '#0B6B41'], cancelled: ['#FFE7E2', '#B3361F']
};

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  return r.json();
}

export default function TrackForm() {
  const [code, setCode] = useState('');
  const [last4, setLast4] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [b, setB] = useState<PublicBooking | null>(null);
  const [moving, setMoving] = useState(false);
  const [day, setDay] = useState('');
  const [slot, setSlot] = useState(SLOTS[1]);
  const [cancelAsk, setCancelAsk] = useState(false);
  const [msg, setMsg] = useState('');
  const [resendOpen, setResendOpen] = useState(false);
  const [phone, setPhone] = useState('');
  const [resendMsg, setResendMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const days = upcomingDays(7).slice(1);

  async function find(e: React.FormEvent) {
    e.preventDefault();
    setErr(''); setMsg('');
    const c = normalizeCode(code);
    if (!c || last4.length !== 4) { setErr('Enter your booking code and the last 4 digits of your phone.'); return; }
    setBusy(true);
    try {
      const r = await fetch(`/api/bookings/${encodeURIComponent(c)}?last4=${last4}`);
      const d = await r.json();
      if (d.ok) { setB(d.booking); setDay(days[0].iso); } else { setB(null); setErr(d.error); }
    } catch { setErr('Could not reach Handdyman. Check your connection.'); }
    setBusy(false);
  }

  async function reschedule() {
    if (!b) return;
    const d = await post(`/api/bookings/${b.code}/reschedule`, { last4, day, slot });
    if (d.ok) { setB(d.booking); setMoving(false); setMsg('Moved to ' + d.booking.dayLabel + ', ' + d.booking.slot + '.'); } else setMsg(d.error);
  }

  async function cancel() {
    if (!b) return;
    if (!cancelAsk) { setCancelAsk(true); return; }
    const d = await post(`/api/bookings/${b.code}/cancel`, { last4 });
    setCancelAsk(false);
    if (d.ok) { setB(d.booking); setMsg('Booking cancelled. Nothing to pay.'); } else setMsg(d.error);
  }

  async function resend() {
    const d = await post('/api/resend', { phone });
    setResendMsg({ ok: !!d.ok, text: d.ok ? d.message : d.error });
  }

  const active = b && b.status !== 'cancelled' && b.status !== 'done';
  const badge = b ? BADGE[b.status] || BADGE.new : BADGE.new;

  return (
    <form className="dark-form" onSubmit={find} aria-label="Track a booking">
      <h3>Track a booking</h3>
      <span style={{ fontSize: 15, color: 'var(--soft)', marginTop: -8 }}>Works on the web too — no app needed.</span>
      <label>Booking code
        <input className="dark-in" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr(''); }} placeholder="HD-XXXXX" autoComplete="off" style={{ letterSpacing: 2 }} />
      </label>
      <label>Last 4 digits of your phone
        <input className="dark-in" value={last4} onChange={(e) => { setLast4(e.target.value.replace(/\D/g, '').slice(0, 4)); setErr(''); }} inputMode="numeric" placeholder="0000" style={{ letterSpacing: 4 }} />
      </label>
      <button className="btn btn-mint" type="submit" disabled={busy}>{busy ? 'Finding…' : 'Find my booking'}</button>
      {err && <span role="alert" className="err">{err}</span>}

      {b && (
        <div className="result" role="status">
          <div className="result-top">
            <strong style={{ fontSize: 18 }}>{b.code} · {b.serviceLabel}</strong>
            <span className="badge" style={{ background: badge[0], color: badge[1] }}>{b.rescheduled && active ? 'Rescheduled' : b.statusLabel}</span>
          </div>
          <p>{b.jobs.map((j) => j.label).join(', ')} · {b.dayLabel}, {b.slot}</p>
          <p>{b.street}, {b.area}</p>
          <p>{b.pro ? `Pro: ${b.pro.name} · ★ ${b.pro.rating}` : 'We are matching you with a pro.'} · from {formatNaira(b.total)}, {b.pay === 'now' ? 'paid in app' : 'pay after'}</p>
          {active && !moving && (
            <div className="row">
              <button type="button" className="small-btn" onClick={() => { setMoving(true); setMsg(''); }}>Reschedule</button>
              <button type="button" className="small-btn danger" onClick={cancel}>{cancelAsk ? 'Tap again to cancel' : 'Cancel booking'}</button>
            </div>
          )}
          {moving && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="row">
                <select aria-label="New day" className="small-btn" value={day} onChange={(e) => setDay(e.target.value)}>
                  {days.map((d) => <option key={d.iso} value={d.iso}>{d.dow} {d.num} {d.mon}</option>)}
                </select>
                <select aria-label="New arrival window" className="small-btn" value={slot} onChange={(e) => setSlot(e.target.value)}>
                  {SLOTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="row">
                <button type="button" className="small-btn" onClick={() => setMoving(false)}>Close</button>
                <button type="button" className="btn btn-dark" style={{ height: 46 }} onClick={reschedule}>Save new time</button>
              </div>
            </div>
          )}
          {msg && <span role="status" style={{ fontSize: 14, fontWeight: 700, color: '#0E7A4B' }}>{msg}</span>}
        </div>
      )}

      <button type="button" className="link-btn" aria-expanded={resendOpen} onClick={() => { setResendOpen(!resendOpen); setResendMsg(null); }}>Lost your code? Resend it</button>
      {resendOpen && (
        <>
          <div className="row">
            <input className="dark-in" style={{ flex: '1 1 200px', fontSize: 16 }} type="tel" value={phone} onChange={(e) => { setPhone(e.target.value); setResendMsg(null); }} placeholder="Phone you booked with" aria-label="Phone number you booked with" />
            <button type="button" className="btn" style={{ flex: '0 0 auto', border: '1.5px solid var(--mint)', background: 'none', color: 'var(--mint)' }} onClick={resend}>Send code</button>
          </div>
          {resendMsg && <span role="status" className={resendMsg.ok ? 'ok-msg' : 'err'}>{resendMsg.text}</span>}
        </>
      )}
    </form>
  );
}
