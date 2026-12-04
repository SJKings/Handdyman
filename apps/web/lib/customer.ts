import { DEFAULT_PROS, normalizeCode, publicBooking, upcomingDays, type Booking } from '@handdyman/shared';
import { last4Ok } from '@handdyman/shared/store';
import { getStore } from './server';

/**
 * Sample booking for app-store reviewers (Google Play). It is never stored:
 * every lookup returns a fresh upcoming booking, and moving or cancelling it
 * only changes the copy that is sent back. Real codes can never collide with it
 * because generated codes never contain the letter L.
 */
export const REVIEW_CODE = 'HD-GPLAY';
export const REVIEW_LAST4 = '0000';

function reviewerBooking(): Booking {
  const tomorrow = upcomingDays(2)[1].iso;
  return {
    code: REVIEW_CODE, createdAt: new Date().toISOString(), status: 'assigned',
    serviceId: 'plumbing', serviceLabel: 'Plumbing',
    jobs: [{ id: 'leak', label: 'Leak repair', price: 15000 }], total: 15000,
    day: tomorrow, slot: '10 – 12 pm', name: 'App Reviewer', phone: '+234 800 000 0000', phoneDigits: '2348000000000',
    street: '14 Admiralty Way, Apt 302', area: 'Lekki', notes: '', pay: 'after', offerCode: '',
    proId: 'yusuf', source: 'App', rescheduled: false
  };
}

export const isReview = (b: Booking) => b.code === REVIEW_CODE;

/** Find a booking the customer may see: right code AND last 4 digits of the phone used to book. */
export async function findForCustomer(code: string, last4: string): Promise<Booking | null> {
  if (normalizeCode(code) === REVIEW_CODE) {
    const b = reviewerBooking();
    return last4Ok(b, last4) ? b : null;
  }
  const b = await getStore().getBooking(code);
  if (!b || !last4Ok(b, last4)) return null;
  return b;
}

export async function toPublic(b: Booking) {
  const pros = isReview(b) ? DEFAULT_PROS : b.proId ? await getStore().listPros() : [];
  return publicBooking(b, pros.find((p) => p.id === b.proId) || null);
}

export const NOT_FOUND = 'We could not find that booking. Check the code in your SMS and the last 4 digits of your phone.';
