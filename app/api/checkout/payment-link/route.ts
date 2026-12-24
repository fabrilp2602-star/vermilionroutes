import { NextResponse } from 'next/server';
import { withValidation } from '@/lib/apiHandler';
import { paymentLinkSchema } from '@/lib/validation';
import { requireAdmin } from '@/lib/adminAuth';
import { generateBookingCode } from '@/lib/server/bookings';
import { createPaymentLink } from '@/lib/server/paymentLinks';

export const runtime = 'nodejs';

// Solo el admin genera enlaces con montos libres. El cobro se hace en la página de pago (PayPal o transferencia).
export const POST = withValidation(paymentLinkSchema, async (request, _ctx, data) => {
  const admin = await requireAdmin(request);
  if ('response' in admin) return admin.response;

  try {
    const tourId = data.tourId || 'custom';
    const ref = await generateBookingCode(tourId);
    await createPaymentLink(ref, { amount: data.amount, tourId, email: data.clientEmail });

    const params = new URLSearchParams({
      tourid: tourId,
      tourTitle: data.tourTitle,
      amount: String(data.amount),
      email: data.clientEmail,
      type: data.paymentType,
      ref,
    });
    return NextResponse.json({ path: `/es/checkout/payment?${params.toString()}` });
  } catch (err) {
    console.error('[payment-link]', err);
    return NextResponse.json({ error: 'No se pudo crear el enlace de pago' }, { status: 503 });
  }
});
