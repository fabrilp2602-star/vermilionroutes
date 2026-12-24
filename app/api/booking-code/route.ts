import { NextResponse } from 'next/server';
import { generateBookingCode } from '@/lib/server/bookings';
import { enforceRateLimit } from '@/lib/security/rateLimit';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, { name: 'booking-code', limit: 20, windowMs: 15 * 60 * 1000 });
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => ({}));
    const code = await generateBookingCode(String(body?.tourId || '').slice(0, 200));
    return NextResponse.json({ success: true, code });
  } catch (err) {
    console.error('[booking-code]', err);
    return NextResponse.json({ success: false, error: 'COUNTER_UNAVAILABLE' }, { status: 503 });
  }
}
