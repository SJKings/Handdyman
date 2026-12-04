import { Suspense } from 'react';
import Nav from '@/components/Nav';
import BookFlow from '@/components/BookFlow';
import { getCatalog } from '@/lib/server';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Book a service — Handdyman' };

export default async function BookPage() {
  const cat = await getCatalog();
  return (
    <div className="book">
      {cat.demo && <div className="demo">Demo mode: connect a database in Vercel → Storage to save real bookings.</div>}
      <Nav />
      <Suspense>
        <BookFlow catalog={cat} />
      </Suspense>
    </div>
  );
}
