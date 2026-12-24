import { NextResponse } from 'next/server';
import { findAffiliateByUsername } from '@/lib/server/affiliates';
import { enforceRateLimit } from '@/lib/security/rateLimit';

export const runtime = 'nodejs';

/** Valida un código de referido. Nunca devuelve correo, cédula, teléfono ni saldos. */
export async function GET(req: Request) {
  const limited = enforceRateLimit(req, { name: 'affiliate-lookup', limit: 60, windowMs: 10 * 60 * 1000 });
  if (limited) return limited;

  try {
    const username = new URL(req.url).searchParams.get('username') || '';
    const found = await findAffiliateByUsername(username);
    if (!found) return NextResponse.json({ found: false });
    const { id, name, referralCode, rank } = found;
    return NextResponse.json({
      found: true,
      affiliate: { id, username: found.username, name, referralCode, rank },
    });
  } catch (err) {
    console.error('[affiliates/public]', err);
    return NextResponse.json({ error: 'UNAVAILABLE' }, { status: 503 });
  }
}
