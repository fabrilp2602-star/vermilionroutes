'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { formatUsd } from '../_lib/format';

const MAX_VIAJEROS = 10;

interface Props {
  open: boolean;
  onClose: () => void;
  modalidad: Modalidad;
  lang: PageLang;
  ui: UiStrings;
}

/**
 * Mini reserva: fecha y viajeros. Luego envia al checkout existente con el
 * producto (tourId/tourTitle), el monto (precio x viajeros) y la fecha.
 */
export function ReservaEstudioModal({ open, onClose, modalidad: m, lang, ui }: Props) {
  const router = useRouter();
  const [fecha, setFecha] = useState('');
  const [viajeros, setViajeros] = useState(1);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const total = m.precioUSD * viajeros;
  const hoy = new Date().toISOString().slice(0, 10);

  function irAlPago(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!fecha) return;
    const params = new URLSearchParams({
      tourId: `estudios-${m.id}`,
      tourTitle: `${ui.checkoutTitle} · ${m.nombre[lang]}`,
      amount: String(total),
      date: fecha,
      travelers: String(viajeros),
      adults: String(viajeros),
      children: '0',
    });
    router.push(`/${lang}/checkout/payment?${params.toString()}`);
  }

  function verPrecios() {
    onClose();
    requestAnimationFrame(() => {
      document.getElementById('estudios-itinerario')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reserva-estudio-titulo"
        className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0E0E14] p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A84C]">{ui.checkoutTitle}</p>
            <h2 id="reserva-estudio-titulo" className="mt-2 font-serif text-2xl font-bold text-[#F5F5F5]">
              {m.nombre[lang]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ui.reserveClose}
            className="rounded-full px-2 py-1 text-xl leading-none text-[#A9A9A9] transition-colors hover:text-white"
          >
            ×
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-[#A9A9A9]">{ui.reserveHint}</p>

        <form onSubmit={irAlPago} className="mt-6 space-y-5">
          <label className="block">
            <span className="text-xs uppercase tracking-[0.15em] text-[#C9A84C]">{ui.reserveTravelDate}</span>
            <input
              type="date"
              required
              min={hoy}
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[#F5F5F5] focus:border-[#C9A84C] focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-[0.15em] text-[#C9A84C]">{ui.reserveTravelers}</span>
            <select
              value={viajeros}
              onChange={(e) => setViajeros(Number(e.target.value))}
              className="mt-2 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[#F5F5F5] focus:border-[#C9A84C] focus:outline-none"
            >
              {Array.from({ length: MAX_VIAJEROS }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n} className="bg-[#0E0E14]">
                  {n}
                </option>
              ))}
            </select>
          </label>

          <div className="border-t border-white/10 pt-5">
            <p className="text-xs uppercase tracking-[0.15em] text-[#C9A84C]">{ui.reserveTotal}</p>
            <p className="mt-1 font-serif text-2xl text-[#F5F5F5]">{formatUsd(total)}</p>
            <p className="mt-1 text-xs text-[#8A8A8A]">
              {viajeros} × {formatUsd(m.precioUSD)} · {ui.perPerson}
            </p>
          </div>

          <button
            type="button"
            onClick={verPrecios}
            className="inline-flex w-full items-center justify-center rounded-xl border border-[#C9A84C]/60 px-5 py-3 text-sm font-semibold text-[#F5D78A] transition-colors hover:border-[#F5D78A] hover:bg-[#C9A84C]/10"
          >
            {ui.viewPrices}
          </button>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-sm text-[#D4D4D4] transition-colors hover:border-white/30"
            >
              {ui.reserveCancel}
            </button>
            <button
              type="submit"
              disabled={!fecha}
              className="inline-flex items-center justify-center rounded-xl border border-amber-400/65 bg-gradient-to-r from-[#DFBA62] via-[#F2D88E] to-[#C7A048] px-5 py-3 text-sm font-bold text-zinc-950 shadow-sm shadow-amber-500/20 transition-all hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {ui.reserveContinue}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
