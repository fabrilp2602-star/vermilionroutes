import { NextResponse } from 'next/server';
import { isSupportedLocale } from '@/lib/consent/constants';
import { isValidOptOutId, recordEmailOptOut } from '@/lib/emailOptOut';
import { enforceRateLimit, PUBLIC_EMAIL_LIMIT } from '@/lib/security/rateLimit';

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * POST /api/unsubscribe?k=<id>
 * - Formulario de la página de baja (incluye el campo `locale`): redirige a la página con ?status=ok|invalid.
 * - Cliente de correo (RFC 8058, List-Unsubscribe-Post): responde JSON sin redirigir.
 */
export async function POST(request: Request) {
  const limited = enforceRateLimit(request, PUBLIC_EMAIL_LIMIT);
  if (limited) return limited;

  const form = await request.formData().catch(() => null);
  const rawLocale = String(form?.get('locale') ?? '');
  const fromPage = isSupportedLocale(rawLocale);
  const id = (new URL(request.url).searchParams.get('k') || String(form?.get('k') ?? ''))
    .trim()
    .toLowerCase();

  const reply = (status: 'ok' | 'invalid' | 'error', httpStatus: number) => {
    if (fromPage) {
      return NextResponse.redirect(new URL(`/${rawLocale}/unsubscribe?status=${status}`, request.url), 303);
    }
    return NextResponse.json({ success: status === 'ok' }, { status: httpStatus, headers: NO_STORE });
  };

  if (!isValidOptOutId(id)) return reply('invalid', 400);

  try {
    await recordEmailOptOut(id, fromPage ? 'page' : 'one_click');
    return reply('ok', 200);
  } catch (err) {
    console.error('[unsubscribe] No se pudo registrar la baja:', err);
    return reply('error', 500);
  }
}
