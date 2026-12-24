/** Reservas y contador secuencial — SOLO SERVIDOR (Admin SDK). */
import { getAdminDb } from '@/lib/firebaseAdmin';
import { buildBookingPayload, tourCodeFor, type NewBooking } from '@/lib/bookings';
import type { BookingRequest } from '@/types';

/** Código oficial R-[AÑO]-[TOUR]-[SECUENCIAL]. La transacción evita números repetidos. */
export async function generateBookingCode(tourId?: string): Promise<string> {
  const db = getAdminDb();
  const counterRef = db.collection('settings').doc('booking_counters');
  const year = new Date().getFullYear();

  const seqNumber = await db.runTransaction(async (tx) => {
    const data = (await tx.get(counterRef)).data() || {};
    const current = data[`seq_${year}`] || data[String(year)];
    const next = typeof current === 'number' && current ? current + 1 : 80;
    tx.set(
      counterRef,
      { [`seq_${year}`]: next, [String(year)]: next, lastUpdated: new Date().toISOString() },
      { merge: true },
    );
    return next;
  });

  return `R-${year}-${tourCodeFor(tourId)}-${seqNumber}`;
}

const UNPAID = ['pending_payment', 'pending_verification'];

/**
 * Guarda una reserva desde una ruta de servidor y devuelve el código con el que quedó.
 *
 * El código puede venir del navegador, así que NO se confía en él: solo se escribe encima de un
 * documento existente si es el mismo pago (mismo id del procesador) o una reserva sin pagar del
 * mismo correo. En cualquier otro caso se asigna un código nuevo.
 */
export async function saveBooking(
  booking: NewBooking,
  options: { ownerEmails?: string[]; overrides?: Partial<BookingRequest> } = {},
): Promise<string> {
  const db = getAdminDb();
  const bookings = db.collection('bookings');
  const docOf = (code: string) => bookings.doc(code.replace(/\//g, '-'));
  // Un pago = una reserva: el webhook y la página de éxito llegan a la vez.
  const orderId = booking.paymentProcessorOrderId;
  const claim = orderId ? db.collection('payment_refs').doc(orderId.replace(/\//g, '-')) : null;

  const claimed = claim ? (await claim.get()).data()?.refCode : undefined;
  if (claimed && (await docOf(claimed).get()).exists) return claimed;

  let refCode: string = claimed || booking.refCode || booking.bookingCode || (await generateBookingCode(booking.tourId));

  const owners = [booking.customerEmail, ...(options.ownerEmails || [])]
    .filter(Boolean)
    .map((email) => email.trim().toLowerCase());

  const existing = (await docOf(refCode).get()).data();
  let keepOriginalTerms = false;
  if (existing) {
    const samePayment =
      !!booking.paymentProcessorOrderId && existing.paymentProcessorOrderId === booking.paymentProcessorOrderId;
    const ownUnpaid =
      UNPAID.includes(existing.paymentStatus) &&
      owners.includes(String(existing.customerEmail || '').toLowerCase());

    if (existing.paymentVerificationStatus === 'verified') {
      if (samePayment) return refCode;
      refCode = await generateBookingCode(booking.tourId);
    } else if (!samePayment && !ownUnpaid) {
      refCode = await generateBookingCode(booking.tourId);
    } else {
      // Sin dinero de por medio no se puede cambiar qué se compró, cuánto ni quién cobra comisión.
      keepOriginalTerms = !samePayment && booking.paymentStatus !== 'paid';
    }
  }

  if (claim && !claimed) {
    const winner = await db.runTransaction(async (tx) => {
      const current = (await tx.get(claim)).data()?.refCode;
      if (current) return current as string;
      tx.create(claim, { refCode, createdAt: new Date().toISOString() });
      return refCode;
    });
    if (winner !== refCode) return winner;
  }

  const payload = {
    ...(await buildBookingPayload({ ...booking, refCode, bookingCode: refCode })),
    ...options.overrides,
  };
  if (keepOriginalTerms) {
    const terms = ['affiliateCode', 'discountApplied', 'tourId', 'tourTitle', 'totalAmount'];
    for (const key of terms) delete (payload as Record<string, unknown>)[key];
  }
  // Firestore no acepta `undefined`.
  await docOf(refCode).set(JSON.parse(JSON.stringify(payload)), { merge: true });
  return refCode;
}
