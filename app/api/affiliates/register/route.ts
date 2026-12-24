import { NextResponse } from 'next/server';
import { registerAffiliate, RegistrationError } from '@/lib/server/affiliates';
import { requireUser } from '@/lib/server/userAuth';
import { enforceRateLimit, PUBLIC_LEAD_LIMIT } from '@/lib/security/rateLimit';
import { sanitizeText } from '@/lib/validation';

export const runtime = 'nodejs';

/** Alta de embajador. El correo y el uid salen del token, nunca del cuerpo. */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, { ...PUBLIC_LEAD_LIMIT, name: 'affiliate-register' });
  if (limited) return limited;

  const auth = await requireUser(req);
  if ('response' in auth) return auth.response;

  try {
    const body = await req.json();
    const name = sanitizeText(String(body?.name || '')).slice(0, 120);
    const cedula = sanitizeText(String(body?.cedula || '')).slice(0, 30);
    if (name.length < 2 || cedula.length < 6) {
      return NextResponse.json({ success: false, error: 'INVALID_DATA' }, { status: 400 });
    }

    await registerAffiliate({
      username: String(body?.username || ''),
      email: auth.user.email,
      authUid: auth.user.uid,
      cedula,
      name,
      phone: sanitizeText(String(body?.phone || '')).slice(0, 40),
      sponsorUsername: String(body?.sponsorUsername || ''),
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    if (err instanceof RegistrationError) {
      return NextResponse.json({ success: false, error: err.code }, { status: 409 });
    }
    console.error('[affiliates/register]', err);
    return NextResponse.json({ success: false, error: 'UNAVAILABLE' }, { status: 503 });
  }
}
