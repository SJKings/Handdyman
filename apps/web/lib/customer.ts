import { publicBooking } from '@handdyman/shared';
import { last4Ok } from '@handdyman/shared/store';
import { getStore } from './server';

/** Find a booking the customer may see: right code AND last 4 digits of the phone used to book. */
export async function findForCustomer(code: string, last4: string) {
  const store = getStore();
  const b = await store.getBooking(code);
  if (!b || !last4Ok(b, last4)) return null;
  return b;
}

export async function toPublic(b: NonNullable<Awaited<ReturnType<typeof findForCustomer>>>) {
  const pro = b.proId ? (await getStore().listPros()).find((p) => p.id === b.proId) : null;
  return publicBooking(b, pro);
}

export const NOT_FOUND = 'We could not find that booking. Check the code in your SMS and the last 4 digits of your phone.';
