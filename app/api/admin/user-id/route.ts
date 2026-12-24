import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { sanitizeText, isValidEmail } from '@/lib/validation';

export const runtime = 'nodejs';

/** La cédula completa de un usuario del sistema se guarda donde el navegador no puede leerla. */
export async function POST(req: Request) {
  const admin = await requireAdmin(req);
  if ('response' in admin) return admin.response;

  try {
    const body = await req.json();
    const email = String(body?.email || '').trim().toLowerCase();
    const cedula = sanitizeText(String(body?.cedula || '')).slice(0, 30);
    if (!isValidEmail(email) || email.includes('/') || !cedula) {
      return NextResponse.json({ error: 'INVALID_DATA' }, { status: 400 });
    }
    await getAdminDb().collection('usuarios_private').doc(email).set({ cedula }, { merge: true });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[admin/user-id]', err);
    return NextResponse.json({ error: 'UNAVAILABLE' }, { status: 503 });
  }
}
