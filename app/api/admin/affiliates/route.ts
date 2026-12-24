import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebaseAdmin';
import { requireAdmin } from '@/lib/adminAuth';
import { AFFILIATES_COLLECTION } from '@/lib/affiliates';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Campos que usa el CRM para el árbol de afiliados. La cédula no sale del servidor. */
const FIELDS = ['username', 'name', 'email', 'parentId', 'rank', 'monthlyVolume', 'salesCount', 'isActive'];

export async function GET(req: Request) {
  const admin = await requireAdmin(req);
  if ('response' in admin) return admin.response;

  try {
    const snap = await getAdminDb().collection(AFFILIATES_COLLECTION).select(...FIELDS).get();
    return NextResponse.json({ affiliates: snap.docs.map((d) => ({ id: d.id, ...d.data() })) });
  } catch (err) {
    console.error('[admin/affiliates]', err);
    return NextResponse.json({ error: 'UNAVAILABLE' }, { status: 503 });
  }
}
