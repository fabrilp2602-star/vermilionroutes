import { NextResponse } from 'next/server';
import { saveLead } from '@/lib/crm/leadStore';
import { enforceRateLimit, PUBLIC_LEAD_LIMIT } from '@/lib/security/rateLimit';
import { isValidEmail, isValidPhone, sanitizeText } from '@/lib/validation';

export const runtime = 'nodejs';

/** Formulario corto de los artículos del blog. */
export async function POST(req: Request) {
  const limited = enforceRateLimit(req, { ...PUBLIC_LEAD_LIMIT, name: 'blog-lead' });
  if (limited) return limited;

  try {
    const body = await req.json();
    const text = (value: unknown, max: number) => sanitizeText(String(value || '')).slice(0, max);
    const name = text(body?.name, 120);
    const contact = text(body?.contact, 200).trim();
    const isEmail = contact.includes('@');

    if (name.length < 2 || !(isEmail ? isValidEmail(contact) : isValidPhone(contact))) {
      return NextResponse.json({ success: false, error: 'INVALID_DATA' }, { status: 400 });
    }

    await saveLead({
      name,
      customerName: name,
      email: isEmail ? contact.toLowerCase() : '',
      phone: isEmail ? '' : contact,
      destination: text(body?.destination, 120) || 'Galapagos & Ecuador',
      travelers: '2 Travelers',
      source: 'blog_showcase',
      notes: text(body?.notes, 400),
      locale: text(body?.locale, 5) || 'en',
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[leads/quick]', err);
    return NextResponse.json({ success: false, error: 'UNAVAILABLE' }, { status: 503 });
  }
}
