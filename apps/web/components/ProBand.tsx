'use client';
import { useState } from 'react';

export default function ProBand({ trades }: { trades: string[] }) {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', trade: trades[0] || '', area: '' });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); setMsg(null); };

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await fetch('/api/pros/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) });
      const d = await r.json();
      setMsg({ ok: !!d.ok, text: d.ok ? d.message : d.error });
      if (d.ok) setF({ name: '', phone: '', trade: f.trade, area: '' });
    } catch { setMsg({ ok: false, text: 'Could not send. Check your connection.' }); }
    setBusy(false);
  }

  return (
    <section id="pros" className="wrap" style={{ paddingBottom: 104 }}>
      <div className="pros">
        <div>
          <strong>Skilled with your hands? Get jobs near you.</strong>
          <p>Join Handdyman as a pro. Set your own hours, get booked and get paid on the day.</p>
        </div>
        <button className="btn btn-white" aria-expanded={open} onClick={() => { setOpen(!open); setMsg(null); }}>{open ? 'Close' : 'Become a pro'}</button>
        {open && (
          <form className="pro-form" onSubmit={apply} aria-label="Apply to become a pro">
            <input value={f.name} onChange={set('name')} placeholder="Full name" aria-label="Full name" />
            <input value={f.phone} onChange={set('phone')} type="tel" placeholder="Phone number" aria-label="Phone number" />
            <select value={f.trade} onChange={set('trade')} aria-label="Your trade">
              {trades.map((t) => <option key={t}>{t}</option>)}
            </select>
            <input value={f.area} onChange={set('area')} placeholder="Area, e.g. Ikeja" aria-label="Area you work in" />
            <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Apply'}</button>
            {msg && <span role="status" className="pro-msg" style={{ color: msg.ok ? '#fff' : '#FFD9D1' }}>{msg.text}</span>}
          </form>
        )}
      </div>
    </section>
  );
}
