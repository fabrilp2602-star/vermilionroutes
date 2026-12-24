import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { findOwnAffiliate } from '@/lib/server/affiliates';
import { requireUser } from '@/lib/server/userAuth';
import { AFFILIATES_COLLECTION } from '@/lib/affiliates';
import { maskId } from '@/lib/maskId';
import { sanitizeText } from '@/lib/validation';

export const runtime = 'nodejs';

/** Perfil propio. La cédula sale recortada: el navegador nunca la recibe entera. */
export async function GET(req: Request) {
  const auth = await requireUser(req);
  if ('response' in auth) return auth.response;

  try {
    const own = await findOwnAffiliate(auth.user);
    return NextResponse.json({ success: true, affiliate: own && { ...own, cedula: maskId(own.cedula) } });
  } catch (err) {
    console.error('[affiliates/me]', err);
    return NextResponse.json({ success: false, error: 'UNAVAILABLE' }, { status: 503 });
  }
}

/** El embajador edita SOLO sus datos de contacto y la marca de cambio de clave. */
export async function PATCH(req: Request) {
  const auth = await requireUser(req);
  if ('response' in auth) return auth.response;

  try {
    const body = await req.json();
    const affiliate = await findOwnAffiliate(auth.user);
    if (!affiliate) return NextResponse.json({ success: false, error: 'NOT_FOUND' }, { status: 404 });

    const updates: Record<string, unknown> = { updatedAt: new Date().toISOString() };
    for (const field of ['name', 'phone', 'address'] as const) {
      if (typeof body?.[field] === 'string') updates[field] = sanitizeText(body[field]).slice(0, 200);
    }
    if (body?.passwordChanged === true) updates.forcePasswordChange = false;

    await getAdminDb().collection(AFFILIATES_COLLECTION).doc(affiliate.id).update(updates);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[affiliates/me]', err);
    return NextResponse.json({ success: false, error: 'UNAVAILABLE' }, { status: 503 });
  }
}
