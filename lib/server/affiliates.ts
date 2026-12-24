/**
 * Escrituras de afiliados — SOLO SERVIDOR (Admin SDK).
 * Las reglas de Firestore no permiten que el navegador toque saldos, comisiones ni altas.
 */
import { FieldValue } from 'firebase-admin/firestore';
import { getAdminDb } from '@/lib/firebaseAdmin';
import {
  AFFILIATES_COLLECTION,
  COMMISSIONS_COLLECTION,
  ROOT_USERNAME,
  RATES,
  type AffiliateAccount,
} from '@/lib/affiliates';

export const WITHDRAWALS_COLLECTION = 'affiliate_withdrawals';
export const USERNAME_PATTERN = /^[a-z0-9._-]{3,40}$/;

export async function findAffiliateByUsername(username: string): Promise<AffiliateAccount | null> {
  const clean = username.trim().toLowerCase();
  if (!USERNAME_PATTERN.test(clean)) return null;
  const snap = await getAdminDb().collection(AFFILIATES_COLLECTION).doc(clean).get();
  return snap.exists ? ({ ...snap.data(), id: snap.id } as AffiliateAccount) : null;
}

export async function findAffiliateByEmail(email: string): Promise<AffiliateAccount | null> {
  const snap = await getAdminDb()
    .collection(AFFILIATES_COLLECTION)
    .where('email', '==', email.trim().toLowerCase())
    .limit(1)
    .get();
  return snap.empty ? null : ({ ...snap.docs[0].data(), id: snap.docs[0].id } as AffiliateAccount);
}

export class RegistrationError extends Error {
  constructor(readonly code: 'USERNAME_TAKEN' | 'EMAIL_REGISTERED' | 'INVALID_USERNAME') {
    super(code);
  }
}

export async function registerAffiliate(params: {
  username: string;
  email: string;
  authUid: string;
  cedula: string;
  name: string;
  phone?: string;
  sponsorUsername?: string;
}): Promise<void> {
  const username = params.username.trim().toLowerCase();
  if (!USERNAME_PATTERN.test(username) || username === ROOT_USERNAME) {
    throw new RegistrationError('INVALID_USERNAME');
  }
  if (await findAffiliateByEmail(params.email)) throw new RegistrationError('EMAIL_REGISTERED');

  const db = getAdminDb();
  const affiliates = db.collection(AFFILIATES_COLLECTION);

  const cleanSponsor = params.sponsorUsername?.trim().toLowerCase();
  const sponsor = cleanSponsor && cleanSponsor !== username ? await findAffiliateByUsername(cleanSponsor) : null;
  const parentId = sponsor?.username || ROOT_USERNAME;
  const granId = sponsor ? sponsor.parentId || sponsor.granId || ROOT_USERNAME : ROOT_USERNAME;
  const siblings = (await affiliates.where('parentId', '==', parentId).count().get()).data().count;
  const rama = `${sponsor ? sponsor.rama || '1' : '1'}.${siblings + 1}`;
  const ramaId = sponsor ? sponsor.ramaId || 1 : siblings + 1;

  const account = {
    id: username,
    username,
    email: params.email,
    cedula: params.cedula.trim(),
    name: params.name.trim(),
    phone: params.phone?.trim() || '',
    address: 'Ecuador',
    referralCode: username,
    parentId,
    granId,
    grandparentId: granId,
    rama,
    ramaId,
    rank: 'Standard',
    totalEarnings: 0,
    availableBalance: 0,
    pendingBalance: 0,
    salesCount: 0,
    monthlyVolume: 0,
    networkVolume: 0,
    cumulativePersonalVolume: 0,
    isActive: true,
    forcePasswordChange: true,
    isEmailVerified: false,
    authUid: params.authUid,
    createdAt: new Date().toISOString(),
  };

  try {
    // create() falla si el documento ya existe: nadie puede pisar la cuenta de otro.
    await affiliates.doc(username).create(account);
  } catch (err) {
    if ((err as { code?: number }).code === 6) throw new RegistrationError('USERNAME_TAKEN');
    throw err;
  }
}

/**
 * Reparte 10% vendedor, 3% padre y 2% abuelo, una sola vez por reserva.
 * Llamar SOLO cuando el dinero está confirmado.
 */
export async function distributeCommissions(params: {
  bookingId: string;
  saleAmount: number;
  affiliateCode: string;
}): Promise<boolean> {
  const { bookingId, saleAmount, affiliateCode } = params;
  if (!(saleAmount > 0)) return false;

  const seller = await findAffiliateByUsername(affiliateCode);
  if (!seller) {
    console.warn(`[commissions] Vendedor "${affiliateCode}" no encontrado.`);
    return false;
  }

  const uplineOrRoot = async (username?: string) => {
    const found = username && username !== seller.username ? await findAffiliateByUsername(username) : null;
    return found || (await findAffiliateByUsername(ROOT_USERNAME));
  };
  const parent = await uplineOrRoot(seller.parentId);
  const grandparent = await uplineOrRoot(seller.granId || seller.grandparentId);

  const payouts = [
    { to: seller, level: 0, rate: RATES.seller, role: 'Venta Directa (10%)' },
    { to: parent, level: 1, rate: RATES.padre, role: 'Bono Padre (3%)' },
    { to: grandparent, level: 2, rate: RATES.abuelo, role: 'Bono Abuelo (2%)' },
  ];

  const db = getAdminDb();
  const commissions = db.collection(COMMISSIONS_COLLECTION);
  const safeId = bookingId.replace(/\//g, '-');

  return db.runTransaction(async (tx) => {
    const existing = await tx.get(commissions.where('bookingId', '==', bookingId).limit(1));
    if (!existing.empty) return false;

    const now = new Date().toISOString();
    for (const { to, level, rate, role } of payouts) {
      const username = to?.username || ROOT_USERNAME;
      const amount = Number((saleAmount * rate).toFixed(3));

      tx.create(commissions.doc(`${safeId}_L${level}`), {
        bookingId,
        saleAmount,
        affiliateUsername: username,
        affiliateName: to?.name || username,
        commissionAmount: amount,
        percentage: rate,
        level,
        role,
        status: 'credited',
        createdAt: now,
      });

      // Sin documento del beneficiario (raíz inexistente) solo queda el registro.
      if (!to) continue;
      tx.set(
        db.collection(AFFILIATES_COLLECTION).doc(username),
        {
          availableBalance: FieldValue.increment(amount),
          totalEarnings: FieldValue.increment(amount),
          networkVolume: FieldValue.increment(saleAmount),
          updatedAt: now,
          ...(level === 0 && {
            salesCount: FieldValue.increment(1),
            monthlyVolume: FieldValue.increment(saleAmount),
            cumulativePersonalVolume: FieldValue.increment(saleAmount),
          }),
        },
        { merge: true },
      );
    }
    return true;
  });
}

/**
 * El perfil del usuario que pregunta. Coincidir el correo no basta: cualquiera puede registrar en
 * Firebase Auth un correo ajeno sin verificarlo. Hace falta el uid del alta o el correo verificado
 * (restablecer la contraseña por correo también lo verifica).
 */
export async function findOwnAffiliate(user: { uid: string; email: string; emailVerified: boolean }) {
  const affiliate = await findAffiliateByEmail(user.email);
  if (!affiliate) return null;
  return affiliate.authUid === user.uid || user.emailVerified ? affiliate : null;
}
