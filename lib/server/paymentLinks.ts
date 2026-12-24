/** Enlaces de pago con monto libre creados por el admin — SOLO SERVIDOR. */
import { getAdminDb } from '@/lib/firebaseAdmin';

const COLLECTION = 'payment_links';

export async function createPaymentLink(ref: string, link: { amount: number; tourId: string; email: string }) {
  await getAdminDb().collection(COLLECTION).doc(ref).create({ ...link, createdAt: new Date().toISOString() });
}

/**
 * Monto autorizado para este código, o null. Es la única vía para cobrar un monto que no cuadra
 * con el catálogo: la URL la puede editar cualquiera, este documento no.
 */
export async function getPaymentLinkAmount(ref?: string): Promise<number | null> {
  if (!ref || ref.includes('/')) return null;
  try {
    const amount = Number((await getAdminDb().collection(COLLECTION).doc(ref).get()).data()?.amount);
    return amount > 0 ? amount : null;
  } catch (err) {
    console.warn('[paymentLinks] no se pudo leer el enlace:', err);
    return null;
  }
}
