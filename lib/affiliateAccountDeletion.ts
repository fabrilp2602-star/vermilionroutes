import type { DocumentReference } from 'firebase-admin/firestore';
import { getAdminAuth, getAdminDb } from '@/lib/firebaseAdmin';
import { AFFILIATES_COLLECTION, COMMISSIONS_COLLECTION, ROOT_USERNAME } from '@/lib/affiliates';

/**
 * Baja de una cuenta de embajador (SERVER ONLY).
 * Lo que se borra: acceso (usuario de Firebase Auth) y datos personales del documento `affiliates`.
 * Lo que se conserva sin datos personales: username, códigos, red, comisiones, importes y fechas,
 * porque son registros contables y la red de embajadores depende de esos códigos.
 */

const WITHDRAWALS_COLLECTION = 'affiliate_withdrawals';
const REMOVED_LABEL = '[eliminado]';
const REMOVED_PAYMENT_DETAILS = '[datos de pago eliminados]';
/** Estados de retiro que ya no requieren pago. Cualquier otro estado bloquea la baja. */
const CLOSED_WITHDRAWAL_STATUSES = new Set(['paid', 'completed', 'rejected', 'cancelled']);
/** Firestore admite hasta 500 operaciones por lote; dejamos margen. */
const BATCH_SIZE = 400;

type Db = ReturnType<typeof getAdminDb>;

export type DeletionFailure =
  | { code: 'NO_AFFILIATE_ACCOUNT'; status: 404 }
  | { code: 'PROTECTED_ACCOUNT'; status: 403 }
  | { code: 'BALANCE_PENDING'; status: 409; amountUsd: number }
  | { code: 'WITHDRAWAL_PENDING'; status: 409 };

export type DeletionResult = { ok: true } | { ok: false; failure: DeletionFailure };

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Busca el embajador por el usuario de Auth y, si no existe, por correo (cuentas anteriores). */
async function findAffiliateRef(db: Db, uid: string, email: string): Promise<DocumentReference | null> {
  const byUid = await db.collection(AFFILIATES_COLLECTION).where('authUid', '==', uid).limit(1).get();
  if (!byUid.empty) return byUid.docs[0].ref;

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return null;
  const byEmail = await db.collection(AFFILIATES_COLLECTION).where('email', '==', cleanEmail).limit(1).get();
  return byEmail.empty ? null : byEmail.docs[0].ref;
}

/**
 * Comprueba saldos y retiros, y anonimiza el documento, todo en una transacción.
 * Si el documento ya está marcado `deleted` (reintento tras un fallo parcial), no vuelve a validar
 * ni a escribir: solo deja pasar al resto del proceso.
 */
async function anonymizeIfAllowed(db: Db, ref: DocumentReference, username: string): Promise<DeletionFailure | null> {
  return db.runTransaction(async (tx): Promise<DeletionFailure | null> => {
    const snap = await tx.get(ref);
    const data = snap.data() ?? {};
    if (data.deleted === true) return null;

    const owed = (Number(data.availableBalance) || 0) + (Number(data.pendingBalance) || 0);
    if (owed > 0) return { code: 'BALANCE_PENDING', status: 409, amountUsd: round2(owed) };

    const withdrawals = await tx.get(
      db.collection(WITHDRAWALS_COLLECTION).where('affiliateUsername', '==', username)
    );
    const hasOpenWithdrawal = withdrawals.docs.some(
      (doc) => !CLOSED_WITHDRAWAL_STATUSES.has(String(doc.get('status') ?? ''))
    );
    if (hasOpenWithdrawal) return { code: 'WITHDRAWAL_PENDING', status: 409 };

    tx.update(ref, {
      name: REMOVED_LABEL,
      email: '',
      cedula: '',
      phone: '',
      address: '',
      isActive: false,
      isEmailVerified: false,
      forcePasswordChange: false,
      deleted: true,
      deletedAt: new Date().toISOString(),
    });
    return null;
  });
}

/** Quita el nombre y los datos de pago de comisiones y retiros del embajador, sin tocar importes ni fechas. */
async function redactLinkedRecords(db: Db, username: string): Promise<void> {
  const plans: Array<{ collection: string; fields: Record<string, string> }> = [
    { collection: COMMISSIONS_COLLECTION, fields: { affiliateName: REMOVED_LABEL } },
    {
      collection: WITHDRAWALS_COLLECTION,
      fields: { affiliateName: REMOVED_LABEL, accountDetails: REMOVED_PAYMENT_DETAILS },
    },
  ];

  for (const plan of plans) {
    const snap = await db.collection(plan.collection).where('affiliateUsername', '==', username).get();
    for (let start = 0; start < snap.docs.length; start += BATCH_SIZE) {
      const batch = db.batch();
      for (const doc of snap.docs.slice(start, start + BATCH_SIZE)) {
        batch.update(doc.ref, plan.fields);
      }
      await batch.commit();
    }
  }
}

/** Borra el acceso. Si Auth ya no tiene el usuario, se considera hecho. */
async function removeLogin(ref: DocumentReference, uid: string): Promise<void> {
  try {
    await getAdminAuth().deleteUser(uid);
  } catch (err) {
    if ((err as { code?: string })?.code !== 'auth/user-not-found') throw err;
  }
  await ref.update({ authUid: null }).catch((err) => {
    console.warn('[account/delete] No se pudo limpiar authUid:', (err as { code?: string })?.code ?? 'error');
  });
}

export async function deleteAffiliateAccount(uid: string, email: string): Promise<DeletionResult> {
  const db = getAdminDb();

  const ref = await findAffiliateRef(db, uid, email);
  if (!ref) return { ok: false, failure: { code: 'NO_AFFILIATE_ACCOUNT', status: 404 } };
  if (ref.id === ROOT_USERNAME) return { ok: false, failure: { code: 'PROTECTED_ACCOUNT', status: 403 } };

  const blocked = await anonymizeIfAllowed(db, ref, ref.id);
  if (blocked) return { ok: false, failure: blocked };

  await redactLinkedRecords(db, ref.id);
  await removeLogin(ref, uid);
  return { ok: true };
}
