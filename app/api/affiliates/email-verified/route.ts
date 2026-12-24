import { NextResponse } from 'next/server';
import { getAdminAuth, getAdminDb } from '@/lib/firebaseAdmin';
import { findAffiliateByEmail } from '@/lib/server/affiliates';
import { AFFILIATES_COLLECTION } from '@/lib/affiliates';
import { enforceRateLimit } from '@/lib/security/rateLimit';

export const runtime = 'nodejs';

/**
 * Copia a Firestore lo que diga Firebase Auth. No exige sesión porque el enlace puede abrirse
 * en otro dispositivo; el cliente no decide el valor, así que no se puede falsear.
 */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, { name: 'affiliate-verified', limit: 10, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  try {
    const email = String((await req.json())?.email || '').trim().toLowerCase();
    const user = email ? await getAdminAuth().getUserByEmail(email).catch(() => null) : null;
    if (user?.emailVerified) {
      const affiliate = await findAffiliateByEmail(email);
      if (affiliate) {
        await getAdminDb().collection(AFFILIATES_COLLECTION).doc(affiliate.id).update({ isEmailVerified: true });
      }
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[affiliates/email-verified]', err);
    return NextResponse.json({ success: false }, { status: 503 });
  }
}
