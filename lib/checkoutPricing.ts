import { mockTours } from '@/data/mock';
import { calculateTourPrice } from '@/lib/pricing';
import { modalidadesEstudios } from '@/app/[locale]/estudios-ecuador/_lib/data';

/** Anticipo minimo permitido: 30% del total (misma regla que paypal/create-order). */
const ANTICIPO_MINIMO = 0.3;
/** Tolerancia en USD para redondeos del cliente. */
const TOLERANCIA_USD = 1;

export interface VerificacionCobro {
  ok: boolean;
  /** Monto a cobrar (el recibido si es valido). */
  amount: number;
  /** true cuando el producto existe en el catalogo y el monto se comparo contra el. */
  catalogo: boolean;
  motivo?: string;
}

interface EntradaCobro {
  tourId?: string | null;
  amount: number;
  passengers?: number;
  travelDate?: string | null;
}

function pasajerosValidos(n: number | undefined): number {
  const x = Math.floor(Number(n));
  return Number.isFinite(x) && x >= 1 && x <= 50 ? x : 1;
}

/** Acepta el monto si cae entre el anticipo minimo y el total del catalogo. */
function enRango(amount: number, minimo: number, maximo: number): VerificacionCobro {
  if (amount < minimo - TOLERANCIA_USD || amount > maximo + TOLERANCIA_USD) {
    return { ok: false, amount, catalogo: true, motivo: 'Amount does not match the catalog price.' };
  }
  return { ok: true, amount: Number(amount.toFixed(2)), catalogo: true };
}

/** Modalidades de estudios: precio por persona x viajeros. */
function totalEstudio(tourId: string, pasajeros: number): number | null {
  const m = modalidadesEstudios.find((x) => `estudios-${x.id}` === tourId);
  return m ? m.precioUSD * pasajeros : null;
}

/**
 * Tours del catalogo: mismo calculo que el asistente de reservas (calculateTourPrice).
 * Minimo = todos ninos al precio mas bajo; maximo = todos adultos a la tarifa mas alta.
 */
function rangoTour(tourId: string, pasajeros: number, date: string | null): { min: number; max: number } | null {
  const tour = mockTours.find((t) => t.id === tourId);
  if (!tour) return null;
  const base3 = tour.price3Star || tour.price || 1050;
  const base4 = tour.price4Star || Math.round(base3 * 1.2);
  const esDiario = tour.durationDays === 1 || (typeof tour.duration === 'object' && String(tour.duration?.en || '').includes('1 DAY'));
  const min = calculateTourPrice(base3, 0, pasajeros, date, esDiario).total;
  const max = calculateTourPrice(base4, pasajeros, 0, date, esDiario).total;
  return { min, max };
}

/**
 * Valida el monto antes de cobrar o registrar una transferencia.
 * Productos conocidos: el monto debe estar entre el anticipo minimo (30%) y el total del catalogo.
 * Productos sin catalogo (itinerario a medida, enlaces del admin): se aceptan sin verificar.
 */
export function verificarMontoCobro(entrada: EntradaCobro): VerificacionCobro {
  const amount = Number(entrada.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, amount: 0, catalogo: false, motivo: 'Invalid amount.' };
  }
  const tourId = entrada.tourId?.trim();
  if (!tourId) return { ok: true, amount, catalogo: false };

  const n = pasajerosValidos(entrada.passengers);
  const totalE = totalEstudio(tourId, n);
  if (totalE !== null) return enRango(amount, ANTICIPO_MINIMO * totalE, totalE);

  const rango = rangoTour(tourId, n, entrada.travelDate ?? null);
  if (rango) return enRango(amount, ANTICIPO_MINIMO * rango.min, rango.max);

  return { ok: true, amount, catalogo: false };
}
