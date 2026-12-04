'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Logo } from './Icons';

const LINKS = [
  ['/#services', 'Services'],
  ['/#how', 'How it works'],
  ['/#track', 'Track a booking'],
  ['/#faq', 'FAQ']
] as const;

export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link href="/" className="logo" onClick={close}>
          <span className="logo-mark"><Logo /></span>Handdyman
        </Link>
        <nav className="nav-links" aria-label="Main">
          {LINKS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
          <Link href="/book" className="btn btn-mint">Book now</Link>
        </nav>
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      <nav className={'menu' + (open ? ' open' : '')} aria-label="Mobile">
        {LINKS.map(([href, label]) => <a key={href} href={href} onClick={close}>{label}</a>)}
        <Link href="/book" className="btn btn-mint" onClick={close}>Book now</Link>
      </nav>
    </header>
  );
}
