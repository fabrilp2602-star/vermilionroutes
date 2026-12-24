import { NextResponse } from 'next/server';
import { withValidation } from '@/lib/apiHandler';
import { payoneerTransferSchema } from '@/lib/validation';
import { generateBookingCode, saveBooking } from '@/lib/server/bookings';
import { sendBookingConfirmationEmail } from '@/lib/email';
import { verificarMontoCobro } from '@/lib/checkoutPricing';
import { getPaymentLinkAmount } from '@/lib/server/paymentLinks';

export const runtime = 'nodejs';

export const POST = withValidation(payoneerTransferSchema, async (_req, _ctx, data) => {
  try {
    // 🛡️ Honeypot Trap Detection (Python Bot / Automated Script Neutralizer)
    if (data._hp_trap) {
      console.warn('[SECURITY] Bot trapped in Payoneer transfer honeypot.');
      return NextResponse.json({ success: true, bookingRef: data.bookingRef, status: 'pending_payment' });
    }

    // Validar el monto antes de escribir nada en Firestore.
    // Enlace del admin: manda el monto que registró el servidor.
    const linkAmount = await getPaymentLinkAmount(data.bookingRef);
    const verif = linkAmount
      ? { ok: true, amount: linkAmount, motivo: undefined }
      : verificarMontoCobro({
        tourId: data.tourId,
        amount: data.amount,
        passengers: data.passengersCount,
        travelDate: data.travelDate,
      });
    if (!verif.ok) {
      console.error(`[SECURITY] Wire transfer rejected: amount ${data.amount} tour ${data.tourId}`);
      return NextResponse.json(
        { success: false, error: 'AMOUNT_MISMATCH', message: verif.motivo },
        { status: 400 }
      );
    }

    let bookingRef = data.bookingRef;
    if (!bookingRef || !bookingRef.startsWith('R-')) {
      bookingRef = await generateBookingCode(data.tourId || 'custom');
    }

    const finalAmount = verif.amount;
    const clientName = data.clientName || data.clientEmail.split('@')[0] || 'Viajero Distinguido';

    // Persist booking in Firestore with status 'pending_payment' (Espera de pago)
    bookingRef = await saveBooking({
      refCode: bookingRef,
      bookingCode: bookingRef,
      tourId: data.tourId || 'custom',
      tourTitle: data.tourTitle || 'Vermilion Routes Expedition',
      customerName: clientName,
      customerEmail: data.clientEmail,
      customerPhone: data.clientPhone || '',
      travelDates: data.travelDate || 'To be confirmed',
      guestsCount: data.guestsCount || '2 Travelers',
      destination: 'Galapagos / Ecuador',
      amountPaid: finalAmount,
      paymentMethod: 'payoneer_wire',
      paymentStatus: 'pending_payment',
      transferRef: `Payoneer Transfer (${data.currency}) - Espera de pago`,
      affiliateCode: data.affiliateCode || undefined,
      discountApplied: Boolean(data.affiliateCode),
      status: 'pending',
    }, {
      // Registrar una transferencia no es cobrarla: el ingreso y la comisión
      // se reconocen cuando el administrador verifica el pago.
      overrides: { amountPaid: 0, paidAmount: 0 },
    });

    // Dispatch email with transfer instructions to client
    if (data.clientEmail) {
      try {
        await sendBookingConfirmationEmail({
          toEmail: data.clientEmail,
          customerName: clientName,
          tourTitle: data.tourTitle || 'Vermilion Routes Expedition',
          bookingRef,
          amountPaid: finalAmount,
          paymentMethod: 'Transferencia Bancaria Internacional (Payoneer USD/EUR)',
          travelDate: data.travelDate || 'To be confirmed',
          guestsCount: data.guestsCount || '2 Travelers',
          locale: data.locale || 'es',
        });
      } catch (emailErr: any) {
        console.warn('[Payoneer Transfer] Email dispatch notice:', emailErr.message);
      }
    }

    return NextResponse.json({
      success: true,
      bookingRef,
      status: 'pending_payment',
      currency: data.currency,
      amount: finalAmount,
    });
  } catch (error: any) {
    console.error('[PAYONEER_TRANSFER_ERROR]', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Payoneer Transfer Registration Error',
        message: error?.message || 'Unable to register pending wire transfer.',
      },
      { status: 500 }
    );
  }
});
