'use client';
import { useState } from 'react';
import Link from 'next/link';
import { CONTACT } from '@handdyman/shared';
import { PlayMark } from './Icons';

const PANELS = {
  terms: { title: 'Terms', lines: ['Prices shown are starting prices. Your pro confirms the final price before any work begins.', 'Reschedule or cancel free up to 2 hours before your arrival window.', 'Pros are independent tradespeople who have passed our ID and skills checks.'] },
  contact: { title: 'Contact us', lines: [] as string[] }
};

export default function Footer({ playUrl }: { playUrl?: string }) {
  const [panel, setPanel] = useState<keyof typeof PANELS | ''>('');
  const [appMsg, setAppMsg] = useState('');
  const p = panel ? PANELS[panel] : null;
  const lines = panel === 'contact' ? ['Have your booking code ready so we can help you faster.'] : p?.lines || [];

  return (
    <footer id="download" className="foot">
      <div className="wrap foot-in">
        <div className="foot-cta">
          <div>
            <h2>Something broken? Fixed by tomorrow.</h2>
            <p>Get the Handdyman app — free on Android.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-start' }}>
            {playUrl ? (
              <a className="btn btn-play" href={playUrl} target="_blank" rel="noopener noreferrer"><PlayMark /><span><small>GET IT ON</small>Google Play</span></a>
            ) : (
              <button className="btn btn-play" onClick={() => setAppMsg('The Android app is coming to Google Play soon. You can book on this website today.')}><PlayMark /><span><small>GET IT ON</small>Google Play</span></button>
            )}
            {appMsg && <span role="status" className="ok-msg">{appMsg}</span>}
          </div>
        </div>
        {p && (
          <div className="panel" role="region" aria-label={p.title}>
            <div className="panel-top"><strong style={{ fontSize: 22 }}>{p.title}</strong><button className="x-btn" aria-label="Close" onClick={() => setPanel('')}>×</button></div>
            {panel === 'contact' && <p>Email us at <a href={`mailto:${CONTACT.email}`} style={{ fontWeight: 700, textDecoration: 'underline' }}>{CONTACT.email}</a> — we reply within one working day.</p>}
            {lines.map((l) => <p key={l}>{l}</p>)}
          </div>
        )}
        <div className="foot-bar">
          <span>© {new Date().getFullYear()} Handdyman</span>
          <nav aria-label="Footer">
            <Link href="/privacy">Privacy policy</Link>
            <button onClick={() => setPanel('terms')}>Terms</button>
            <a href="/#pros">Become a pro</a>
            <button onClick={() => setPanel('contact')}>Contact</button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
