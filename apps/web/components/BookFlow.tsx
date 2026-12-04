'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { CONTACT, formatNaira, PAY, type PublicBooking } from '@handdyman/shared';
import type { PublicCatalog } from '@/lib/server';
import { Check, ServiceIcon } from './Icons';

type Errors = Partial<Record<'serviceId' | 'jobs' | 'day' | 'slot' | 'name' | 'phone' | 'street' | 'area' | 'offerCode', string>>;

export default function BookFlow({ catalog }: { catalog: PublicCatalog }) {
  const params = useSearchParams();
  const first = catalog.services.find((s) => s.id === params.get('service')) || catalog.services[0];
  const [svcId, setSvcId] = useState(first?.id || '');
  const [sel, setSel] = useState<string[]>(first ? [first.jobs[0].id] : []);
  const [day, setDay] = useState(catalog.days[1]?.iso || catalog.days[0].iso);
  const [slot, setSlot] = useState(catalog.slots[1]);
  const [pay, setPay] = useState<'after' | 'now'>('after');
  const [f, setF] = useState({ street: '', area: catalog.areas[0] || '', name: '', phone: '', notes: '', offerCode: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [formErr, setFormErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<PublicBooking | null>(null);
  const [copied, setCopied] = useState(false);

  const svc = catalog.services.find((s) => s.id === svcId);
  const picked = useMemo(() => (svc ? svc.jobs.filter((j) => sel.includes(j.id)) : []), [svc, sel]);
  const total = picked.reduce((t, j) => t + j.price, 0);
  const dayObj = catalog.days.find((d) => d.iso === day);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => { setF({ ...f, [k]: e.target.value }); setErrors({ ...errors, [k]: undefined }); setFormErr(''); };

  if (!catalog.acceptBookings) {
    return <div className="done"><div className="card"><h2>Bookings are paused</h2><p style={{ margin: 0, color: 'var(--muted)' }}>We are not taking new bookings right now. Please try again later or email <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.</p></div></div>;
  }

  async function submit() {
    setBusy(true); setFormErr('');
    try {
      const r = await fetch('/api/bookings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId: svcId, jobs: sel, day, slot, pay, ...f, source: 'Website' })
      });
      const d = await r.json();
      if (d.ok) { setDone(d.booking); window.scrollTo({ top: 0 }); }
      else { setErrors(d.errors || {}); setFormErr(d.error || 'Something went wrong.'); }
    } catch { setFormErr('Could not reach Handdyman. Check your connection and try again.'); }
    setBusy(false);
  }

  if (done) {
    return (
      <div className="done">
        <div className="code-card">
          <span style={{ width: 56, height: 56, borderRadius: 18, background: 'var(--mint)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Check color="#0B3B2C" size={30} /></span>
          <h1 style={{ margin: 0, fontSize: 30, letterSpacing: -.6 }}>You are booked!</h1>
          <p style={{ margin: 0, color: 'var(--soft)' }}>Save this code. Use it with the last 4 digits of your phone to track, reschedule or cancel.</p>
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: '#A9D8C3' }}>Booking code</span>
          <span className="code">{done.code}</span>
          <button className="btn btn-mint" onClick={async () => { try { await navigator.clipboard.writeText(done.code); setCopied(true); } catch { setCopied(false); } }}>{copied ? 'Copied' : 'Copy code'}</button>
          <div className="kv"><span>Service</span><b>{done.serviceLabel} · {done.jobs.map((j) => j.label).join(', ')}</b></div>
          <div className="kv"><span>When</span><b>{done.dayLabel}, {done.slot}</b></div>
          <div className="kv"><span>Where</span><b>{done.street}, {done.area}</b></div>
          <div className="kv"><span>Estimate</span><b>from {formatNaira(done.total)} · {PAY[done.pay]}</b></div>
        </div>
        <Link href="/#track" className="btn btn-dark">Track this booking</Link>
        <Link href="/" className="btn btn-line">Back to home</Link>
      </div>
    );
  }

  return (
    <>
      <div className="book-in">
        <section className="card" aria-label="Choose jobs">
          <h2>What do you need?</h2>
          <div className="chips" role="tablist" aria-label="Service">
            {catalog.services.map((s) => (
              <button key={s.id} role="tab" aria-selected={s.id === svcId} className={'chip' + (s.id === svcId ? ' on' : '')} onClick={() => { setSvcId(s.id); setSel([s.jobs[0].id]); setErrors({}); }}>{s.label}</button>
            ))}
          </div>
          {svc && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: 14, borderRadius: 18, background: svc.bg }}>
              <span className="svc-icon" style={{ background: '#fff', width: 52, height: 52 }}><ServiceIcon id={svc.id} color={svc.fg} /></span>
              <span><strong style={{ display: 'block' }}>{svc.tag}</strong><small style={{ color: '#34433E' }}>Vetted pros · upfront prices · pay after the job</small></span>
            </div>
          )}
          {svc?.jobs.map((j) => {
            const on = sel.includes(j.id);
            return (
              <button key={j.id} className={'opt' + (on ? ' on' : '')} aria-pressed={on} onClick={() => { setSel(on ? sel.filter((x) => x !== j.id) : [...sel, j.id]); setErrors({ ...errors, jobs: undefined }); }}>
                <span className="box">{on && <Check />}</span>
                <span className="opt-text"><strong>{j.label}</strong><small>{j.sub}</small></span>
                <span className="opt-price">from {formatNaira(j.price)}</span>
              </button>
            );
          })}
          {errors.jobs && <span className="err-light">{errors.jobs}</span>}
          <span className="label">Payment</span>
          <div className="row">
            {(['after', 'now'] as const).map((p) => (
              <button key={p} className={'opt' + (pay === p ? ' on' : '')} aria-pressed={pay === p} onClick={() => setPay(p)}>
                <span style={{ width: 18, height: 18, borderRadius: '50%', border: pay === p ? '6px solid #11573F' : '2px solid #B9C6C1', flexShrink: 0 }} />
                <strong style={{ fontSize: 14 }}>{PAY[p]}</strong>
              </button>
            ))}
          </div>
        </section>

        <section className="card" aria-label="When and where">
          <h2>When &amp; where?</h2>
          <span className="label">Pick a day</span>
          <div className="days">
            {catalog.days.map((d) => (
              <button key={d.iso} className={'day' + (d.iso === day ? ' on' : '')} aria-pressed={d.iso === day} onClick={() => setDay(d.iso)}><small>{d.dow}</small><b>{d.num}</b></button>
            ))}
          </div>
          <span className="label">Arrival window</span>
          <div className="slots">
            {catalog.slots.map((s) => <button key={s} className={'slot' + (s === slot ? ' on' : '')} aria-pressed={s === slot} onClick={() => setSlot(s)}>{s}</button>)}
          </div>
          <span className="label">Address &amp; contact</span>
          <div className="fields">
            <label className="field">Street, building &amp; apt<input value={f.street} onChange={set('street')} aria-invalid={!!errors.street} placeholder="e.g. 14 Admiralty Way, Apt 302" />{errors.street && <em>{errors.street}</em>}</label>
            <label className="field">Area
              <select value={f.area} onChange={set('area')}>{catalog.areas.map((a) => <option key={a}>{a}</option>)}</select>
            </label>
            <label className="field">Name<input value={f.name} onChange={set('name')} aria-invalid={!!errors.name} placeholder="So the pro knows who to ask for" autoComplete="name" />{errors.name && <em>{errors.name}</em>}</label>
            <label className="field">Phone number<input value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} type="tel" placeholder="+234 800 000 0000" autoComplete="tel" />{errors.phone && <em>{errors.phone}</em>}</label>
          </div>
          <label className="field">Notes for the pro (optional)<input value={f.notes} onChange={set('notes')} placeholder="e.g. leak under the kitchen sink, parking at the back" /></label>
          <label className="field">Offer code (optional)<input value={f.offerCode} onChange={(e) => { setF({ ...f, offerCode: e.target.value.toUpperCase() }); setErrors({ ...errors, offerCode: undefined }); }} aria-invalid={!!errors.offerCode} placeholder={catalog.offers[0]?.code || 'CODE'} />{errors.offerCode && <em>{errors.offerCode}</em>}</label>
          <p className="consent">Your name, phone and address are shared only with the pro doing your job. See our <a href="/privacy" target="_blank" rel="noopener">Privacy policy</a>.</p>
        </section>
      </div>

      <div className="bar">
        <div className="bar-in">
          <div>
            <small>{picked.length ? picked.map((j) => j.label).join(', ') : 'No job selected'} · {dayObj ? `${dayObj.dow} ${dayObj.num} ${dayObj.mon}` : ''}, {slot}</small>
            <strong>from {formatNaira(total)}</strong>
            {formErr && <span role="alert" className="err-light">{formErr}</span>}
          </div>
          <button className="btn btn-dark" onClick={submit} disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'} <Check color="#2ED18A" size={18} /></button>
        </div>
      </div>
    </>
  );
}
