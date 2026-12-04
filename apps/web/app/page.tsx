import Link from 'next/link';
import { formatNaira, SERVICES } from '@handdyman/shared';
import Nav from '@/components/Nav';
import TrackForm from '@/components/TrackForm';
import ProBand from '@/components/ProBand';
import Footer from '@/components/Footer';
import { ServiceIcon, PlayMark } from '@/components/Icons';
import { getCatalog } from '@/lib/server';

export const dynamic = 'force-dynamic';

const FAQ = [
  ['I lost my booking code. What now?', 'It’s in the text message we sent. You can also tap “Lost your code? Resend it” above and enter the phone number you booked with.'],
  ['How do I pay?', 'Pay your pro by cash, card or transfer after the job, or pay by card in the app. You are only charged when the work is done.'],
  ['Can I reschedule or cancel?', 'Yes — free up to 2 hours before your arrival window. Find your booking with your code and choose Reschedule or Cancel.'],
  ['Who are the pros?', 'Independent tradespeople who have passed our ID and skills checks before taking their first job.']
];

export default async function Home() {
  const cat = await getCatalog();
  const playUrl = process.env.NEXT_PUBLIC_PLAY_URL || '';
  return (
    <>
      {cat.demo && <div className="demo">Demo mode: connect a database in Vercel → Storage to save real bookings.</div>}
      <Nav />

      <section id="top" className="hero">
        <div className="wrap hero-in">
          <div className="hero-copy">
            <span className="pill"><i />Now booking in Lagos &amp; Abuja</span>
            <h1>Book a trusted handyman in <em>under a minute.</em></h1>
            <p>Pick a service, choose a time and get a booking code. Upfront prices in Naira, vetted pros, and you pay after the job.</p>
            <div className="hero-ctas">
              <Link href="/book" className="btn btn-mint" style={{ height: 58, fontSize: 17 }}>Book a service
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0B3B2C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
              </Link>
              <a href="#download" className="btn btn-play" style={{ height: 58 }}><PlayMark /><span><small>GET IT ON</small>Google Play</span></a>
            </div>
            <div className="hero-stats">
              <span><strong>12</strong>home services</span>
              <span><strong>4.8★</strong>average pro rating</span>
              <span><strong>2 hrs</strong>free cancellation</span>
            </div>
          </div>
          <div className="hero-phone" aria-hidden="true">
            <div className="phone">
              <small>Service area · Lekki, Lagos</small>
              <h3>What needs fixing today?</h3>
              <div className="search">Search plumbing, AC, painting…</div>
              <div className="grid">
                {cat.services.slice(0, 8).map((s) => (
                  <div key={s.id}><span style={{ background: s.bg }}><ServiceIcon id={s.id} color={s.fg} size={24} /></span>{s.label.split(' ')[0]}</div>
                ))}
              </div>
              <div className="offer"><small style={{ color: '#E2DCFF' }}>Plumbing</small><b>Leaks fixed, fast</b><small style={{ color: '#E2DCFF' }}>From {formatNaira(cat.services.find((s) => s.id === 'plumbing')?.from ?? 12000)}</small></div>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="kicker">Services</span><h2>One app for every fix around the home</h2></div>
            <p>Upfront starting prices on every service. Your pro confirms the final price before any work begins.</p>
          </div>
          <div className="svc-grid">
            {cat.services.map((s) => (
              <Link key={s.id} href={`/book?service=${s.id}`} className="svc-card">
                <span className="svc-icon" style={{ background: s.bg }}><ServiceIcon id={s.id} color={s.fg} size={30} /></span>
                <span>
                  <strong>{s.label}</strong>
                  <p>{s.desc}</p>
                </span>
                <span className="from">from {formatNaira(s.from)}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="sec sec-tile">
        <div className="wrap">
          <div className="sec-head">
            <div><span className="kicker">How it works</span><h2>Three steps. One booking code.</h2></div>
          </div>
          <div className="steps">
            <div className="step"><b>1</b><strong>Pick a service</strong><p>Choose what needs fixing and see the starting price straight away.</p></div>
            <div className="step"><b>2</b><strong>Choose a time &amp; place</strong><p>A 2-hour arrival window that suits you, at your address.</p></div>
            <div className="step"><b>3</b><strong>Get your booking code</strong><p>We text it to you. Use it to track your pro, reschedule or cancel.</p></div>
          </div>
        </div>
      </section>

      <section id="track" className="sec">
        <div className="wrap track">
          <div className="track-copy">
            <span className="kicker">Your booking code</span>
            <h2 style={{ margin: 0, fontSize: 'clamp(32px, 3.6vw, 48px)', lineHeight: 1.1, letterSpacing: -1.2 }}>Everything about your booking, in one code</h2>
            <p>Every booking gets a short code like HD-7K3Q9. With it and the last 4 digits of your phone you can see your pro, reschedule or cancel — on the app or right here.</p>
            <div className="feature"><span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E7A4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg></span><span><strong>Vetted, rated pros</strong><small>ID and skills checked before their first job.</small></span></div>
            <div className="feature"><span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E7A4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2" /><path d="M12 12h.01M17 12h.01M7 12h.01" /></svg></span><span><strong>Pay after the job</strong><small>Cash, card or transfer once you are happy with the work.</small></span></div>
            <div className="feature"><span><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E7A4B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></svg></span><span><strong>Change of plans? No problem</strong><small>Reschedule or cancel free up to 2 hours before.</small></span></div>
          </div>
          <TrackForm />
        </div>
      </section>

      <ProBand trades={SERVICES.map((s) => s.label)} />

      <section id="faq" className="wrap" style={{ paddingBottom: 104 }}>
        <h2 style={{ margin: '0 0 28px', textAlign: 'center', fontSize: 'clamp(32px, 3.6vw, 48px)', letterSpacing: -1.2 }}>Questions, answered</h2>
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>
          ))}
        </div>
      </section>

      <Footer supportPhone={cat.supportPhone} playUrl={playUrl} />
    </>
  );
}
