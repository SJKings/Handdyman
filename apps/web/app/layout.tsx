import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://handdyman.space'),
  title: 'Handdyman — Book a trusted handyman in under a minute',
  description: 'Plumbing, electrical, AC, painting and more across Lagos and Abuja. Upfront prices in Naira, pay after the job, track everything with one booking code.',
  icons: { icon: '/icon.svg' },
  openGraph: {
    title: 'Handdyman',
    description: 'Book a trusted handyman in under a minute. Pay after the job.',
    type: 'website'
  }
};

export const viewport: Viewport = { themeColor: '#0B3B2C', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
