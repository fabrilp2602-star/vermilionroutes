import { createHash } from 'node:crypto';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { isSupportedLocale } from '@/lib/consent/constants';

/**
 * Bajas de correo comercial (SERVER ONLY).
 * La lista `email_optouts` guarda un SHA-256 del correo normalizado, nunca la dirección en claro.
 * Ese identificador no depende de ningún secreto: rotar JWT_SECRET no reactiva a nadie.
 */

const COLLECTION = 'email_optouts';
const ID_PATTERN = /^[a-f0-9]{64}$/;

export function isValidOptOutId(value: string): boolean {
  return ID_PATTERN.test(value);
}

/** Identificador de baja de un correo. */
export function optOutId(email: string): string {
  return createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
}

/** true si la dirección pidió no recibir correos comerciales. Si Firestore falla, el error se propaga (no se envía). */
export async function isEmailOptedOut(email: string): Promise<boolean> {
  const snap = await getAdminDb().collection(COLLECTION).doc(optOutId(email)).get();
  return snap.exists;
}

export async function recordEmailOptOut(id: string, source: 'one_click' | 'page'): Promise<void> {
  if (!isValidOptOutId(id)) throw new Error('INVALID_OPT_OUT_ID');
  await getAdminDb()
    .collection(COLLECTION)
    .doc(id)
    .set({ createdAt: new Date().toISOString(), source }, { merge: true });
}

/** Quita la baja: solo se llama cuando el titular confirma de nuevo la suscripción por su propio correo. */
export async function clearEmailOptOut(email: string): Promise<void> {
  await getAdminDb().collection(COLLECTION).doc(optOutId(email)).delete();
}

function publicBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_BASE_URL;
  if (process.env.NODE_ENV === 'production') {
    return configured && !configured.includes('localhost') ? configured : 'https://www.vermilionroutes.com';
  }
  return configured || 'http://localhost:3005';
}

/** Enlaces de baja de un correo: página con confirmación y POST de un clic para el cliente de correo. */
export function unsubscribeLinks(email: string, locale: string) {
  const base = publicBaseUrl();
  const id = optOutId(email);
  const safeLocale = isSupportedLocale(locale) ? locale : 'en';
  return {
    pageUrl: `${base}/${safeLocale}/unsubscribe?k=${id}`,
    oneClickUrl: `${base}/api/unsubscribe?k=${id}`,
  };
}
