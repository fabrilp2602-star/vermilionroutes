import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { findOwnAffiliate, WITHDRAWALS_COLLECTION } from '@/lib/server/affiliates';
import { requireUser } from '@/lib/server/userAuth';
import { AFFILIATES_COLLECTION } from '@/lib/affiliates';
import { sanitizeText } from '@/lib/validation';
import { enforceRateLimit } from '@/lib/security/rateLimit';

export const runtime = 'nodejs';

const MIN_WITHDRAWAL_USD = 50;

/** Solicitud de retiro. El saldo se comprueba aquí, descontando lo que ya está pendiente. */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, { name: 'affiliate-withdrawal', limit: 5, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  const auth = await requireUser(req);
  if ('response' in auth) return auth.response;

  try {
    const body = await req.json();
    const amount = Math.round(Number(body?.amount) * 100) / 100;
    const method = sanitizeText(String(body?.method || '')).slice(0, 80);
    const accountDetails = sanitizeText(String(body?.accountDetails || '')).slice(0, 500);
    if (!(amount >= MIN_WITHDRAWAL_USD) || !method || !accountDetails) {
      return NextResponse.json({ success: false, error: 'INVALID_DATA' }, { status: 400 });
    }

    const me = await findOwnAffiliate(auth.user);
    if (!me) return NextResponse.json({ success: false, error: 'NOT_FOUND' }, { status: 404 });

    const db = getAdminDb();
    const withdrawals = db.collection(WITHDRAWALS_COLLECTION);
    const accepted = await db.runTransaction(async (tx) => {
      const fresh = await tx.get(db.collection(AFFILIATES_COLLECTION).doc(me.id));
      const pending = await tx.get(withdrawals.where('affiliateUsername', '==', me.username));
      const reserved = pending.docs
        .filter((d) => d.data().status === 'pending')
        .reduce((sum, d) => sum + Number(d.data().amountUsd || 0), 0);
      if (amount > Number(fresh.data()?.availableBalance || 0) - reserved) return false;

      tx.create(withdrawals.doc(), {
        affiliateUsername: me.username,
        affiliateName: me.name,
        amountUsd: amount,
        method,
        accountDetails,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
      return true;
    });

    return accepted
      ? NextResponse.json({ success: true })
      : NextResponse.json({ success: false, error: 'INSUFFICIENT_BALANCE' }, { status: 409 });
  } catch (err) {
    console.error('[affiliates/withdrawals]', err);
    return NextResponse.json({ success: false, error: 'UNAVAILABLE' }, { status: 503 });
  }
}
