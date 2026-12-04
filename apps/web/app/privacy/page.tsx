import type { Metadata } from 'next';
import { CONTACT, PRIVACY } from '@handdyman/shared';
import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import { getCatalog } from '@/lib/server';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Privacy Policy — Handdyman',
  description: 'How Handdyman collects, uses and protects your personal data.',
  alternates: { canonical: '/privacy' }
};

export default async function PrivacyPage() {
  const cat = await getCatalog();
  return (
    <>
      <Nav />
      <main className="legal">
        <div className="legal-in">
          <h1>{PRIVACY.title}</h1>
          <p className="legal-date">Last updated: {PRIVACY.updated}</p>
          {PRIVACY.intro.map((t) => <p key={t}>{t}</p>)}
          {PRIVACY.sections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.paragraphs?.map((t) => <p key={t}>{t}</p>)}
              {s.bullets && <ul>{s.bullets.map((t) => <li key={t}>{t}</li>)}</ul>}
              {s.after?.map((t) => <p key={t}>{t}</p>)}
            </section>
          ))}
          <div className="legal-contact">
            <strong>Questions or requests about your data?</strong>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
      </main>
      <Footer supportPhone={cat.supportPhone} playUrl={process.env.NEXT_PUBLIC_PLAY_URL || ''} />
    </>
  );
}
