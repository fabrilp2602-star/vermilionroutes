import { NextResponse } from 'next/server';
import { sendNewsletterVerificationEmail, generateNewsletterToken } from '@/lib/email';
import { getAdminDb } from '@/lib/firebaseAdmin';

import { isValidEmail } from '@/lib/validation';
import { enforceRateLimit, PUBLIC_EMAIL_LIMIT } from '@/lib/security/rateLimit';

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, PUBLIC_EMAIL_LIMIT);
  if (limited) return limited;

  try {
    const body = await request.json();
    const { email, affiliateId, _hp_trap, website_url } = body;

    // 🛡️ Honeypot Trap Detection (Python Bot / Form Spammer Neutralizer)
    if (_hp_trap || website_url) {
      console.warn('[SECURITY] Bot trapped in newsletter honeypot.');
      return NextResponse.json({ success: true, message: 'Correo enviado' });
    }

    if (!email || !isValidEmail(email)) {
      return NextResponse.json({ error: 'Correo electrónico inválido' }, { status: 400 });
    }

    // 1. Generate token
    const token = generateNewsletterToken(email, affiliateId || null);
    
    // 2. Save pending lead in Firebase
    try {
      await getAdminDb().collection('clientes_destacados').add({
        email,
        affiliateId: affiliateId || null,
        status: 'verificacion_pendiente',
        createdAt: new Date(),
        source: 'newsletter_form',
      });
    } catch (dbError) {
      console.error('Error saving to Firebase:', dbError);
    }

    // 3. Send email
    await sendNewsletterVerificationEmail(email, token);

    return NextResponse.json({ success: true, message: 'Correo enviado' });
  } catch (error: any) {
    console.error('Error in newsletter route:', error);
    return NextResponse.json({ error: 'Error procesando la solicitud' }, { status: 500 });
  }
}
