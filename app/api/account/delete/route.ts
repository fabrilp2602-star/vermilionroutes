import { NextResponse } from 'next/server';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { requireAdmin } from '@/lib/adminAuth';
import { getAdminAuth, FirebaseAdminUnavailableError } from '@/lib/firebaseAdmin';
import { deleteAffiliateAccount } from '@/lib/affiliateAccountDeletion';

const NO_STORE = { 'Cache-Control': 'no-store' };

function fail(status: number, error: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: false, error, ...extra }, { status, headers: NO_STORE });
}

/**
 * POST /api/account/delete — elimina la cuenta de embajador del usuario que llama.
 * Requiere `Authorization: Bearer <ID token>` y el cuerpo `{ "confirm": true }`.
 */
export async function POST(request: Request) {
  try {
    const header = request.headers.get('authorization') || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
    if (!token) return fail(401, 'UNAUTHENTICATED');

    const body = (await request.json().catch(() => null)) as { confirm?: unknown } | null;
    if (body?.confirm !== true) return fail(400, 'CONFIRMATION_REQUIRED');

    let decoded: DecodedIdToken;
    try {
      decoded = await getAdminAuth().verifyIdToken(token);
    } catch {
      return fail(401, 'UNAUTHENTICATED');
    }

    // Las cuentas del panel interno no se borran desde aquí: el mismo usuario de Auth daría acceso al panel.
    const staff = await requireAdmin(request);
    if ('user' in staff) return fail(403, 'PROTECTED_ACCOUNT');
    if (staff.response.status === 503) return staff.response;

    const result = await deleteAffiliateAccount(decoded.uid, decoded.email || '');
    if ('failure' in result) {
      const { failure } = result;
      return fail(failure.status, failure.code, 'amountUsd' in failure ? { amountUsd: failure.amountUsd } : {});
    }

    return NextResponse.json({ success: true }, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof FirebaseAdminUnavailableError) {
      return NextResponse.json({ success: false, error: err.code, detail: err.detail }, { status: 503, headers: NO_STORE });
    }
    console.error('[account/delete] Error eliminando la cuenta de embajador:', err);
    return fail(500, 'DELETE_FAILED');
  }
}
