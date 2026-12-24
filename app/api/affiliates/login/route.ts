import { NextResponse } from 'next/server';
import { findAffiliateByUsername } from '@/lib/server/affiliates';
import { enforceRateLimit } from '@/lib/security/rateLimit';

export const runtime = 'nodejs';

const IDENTITY_URL = 'https://identitytoolkit.googleapis.com/v1/accounts';

function identity(action: 'signInWithPassword' | 'sendOobCode', body: Record<string, unknown>) {
  return fetch(`${IDENTITY_URL}:${action}?key=${process.env.NEXT_PUBLIC_FIREBASE_API_KEY}`, {
    method: 'POST',
    // La clave web puede estar restringida por dominio.
    headers: { 'Content-Type': 'application/json', Referer: 'https://www.vermilionroutes.com/' },
    body: JSON.stringify(body),
  });
}

/**
 * Ingreso y recuperación por nombre de usuario, sin revelar el correo a desconocidos.
 * - { username, password }: devuelve el correo solo si la contraseña es correcta.
 * - { username, reset: true }: envía el enlace de recuperación; responde igual exista o no.
 */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, { name: 'affiliate-login', limit: 10, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  try {
    const body = await req.json();
    const affiliate = await findAffiliateByUsername(String(body?.username || ''));

    if (body?.reset) {
      if (affiliate?.email) await identity('sendOobCode', { requestType: 'PASSWORD_RESET', email: affiliate.email });
      return NextResponse.json({ success: true });
    }

    const password = String(body?.password || '');
    if (affiliate?.email && password) {
      const res = await identity('signInWithPassword', { email: affiliate.email, password });
      if (res.ok) return NextResponse.json({ success: true, email: affiliate.email });
    }
    return NextResponse.json({ success: false, error: 'INVALID_CREDENTIALS' }, { status: 401 });
  } catch (err) {
    console.error('[affiliates/login]', err);
    return NextResponse.json({ success: false, error: 'UNAVAILABLE' }, { status: 503 });
  }
}
