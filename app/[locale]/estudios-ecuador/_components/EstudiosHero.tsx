'use client';

import { MessageCircle, ChevronDown, CalendarCheck, CalendarClock } from 'lucide-react';
import { CALL_BOOKING_URL } from '@/data/planTrip';
import type { UiStrings } from '../_lib/ui';

const WA_NUMBER = '593960039156';
const WA_MSG = encodeURIComponent('Hola, me interesa el programa de Viaje de Estudios a Ecuador y Galápagos. ¿Podrían darme más información?');
const WA_URL = `https://wa.me/${WA_NUMBER}?text=${WA_MSG}`;

function scrollToPrograma() {
  document.getElementById('programa')?.scrollIntoView({ behavior: 'smooth' });
}

function openReservaModal() {
  window.dispatchEvent(new CustomEvent('estudios:openReserva'));
  setTimeout(scrollToPrograma, 50);
}

/** Hero a pantalla casi completa. La pelicula oscura solo cubre la izquierda; la derecha queda nitida. */
export function EstudiosHero({ ui }: { ui: UiStrings }) {
  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-[#0A0A0F] text-white md:min-h-[100vh]">
      <div className="absolute inset-0 bg-[url('/images/tours/9-16/galapagos-piquero-patas-azules-9-16.webp')] bg-cover bg-center md:hidden" aria-hidden="true" />
      <div className="absolute inset-0 hidden bg-[url('/intro-hero-bg.webp')] bg-cover bg-center md:block" aria-hidden="true" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F]/95 via-[#0A0A0F]/45 to-[#0A0A0F]/20 md:hidden" aria-hidden="true" />
      <div className="absolute inset-0 hidden bg-gradient-to-r from-[#0A0A0F]/95 from-0% via-[#0A0A0F]/70 via-35% to-transparent to-65% md:block" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0A0A0F] to-transparent md:h-48" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-7xl px-4 pb-32 pt-28 md:px-6 md:pb-20 md:pt-40">
        <div className="max-w-none md:max-w-3xl">
          <p className="mb-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] md:mb-5 md:gap-3 md:text-xs md:tracking-widest">
            <span className="h-[2px] w-6 rounded-full bg-white md:w-8" aria-hidden="true" />
            {ui.eyebrow}
          </p>
          <h1 className="max-w-none font-oswald text-[1.8rem] font-extrabold uppercase leading-[1.03] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] md:text-6xl">
            {ui.h1}
          </h1>
          <p className="mt-4 max-w-2xl text-[13px] leading-6 text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] md:mt-6 md:text-lg md:leading-relaxed">
            {ui.intro}
          </p>

          {/* ── CTAs ── */}
          <div className="mt-6 grid w-full max-w-[620px] grid-cols-1 gap-2 md:mt-10 md:grid-cols-2 md:gap-3">

            {/* Reservar ahora — primario dorado */}
            <button
              type="button"
              onClick={openReservaModal}
              className="group flex min-w-0 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F5D78A] via-[#C9A84C] to-[#B8860B] px-3 py-3 text-[11px] font-black uppercase tracking-[0.1em] text-[#0A0A0F] shadow-lg shadow-[#C9A84C]/30 transition-all duration-200 hover:shadow-[#C9A84C]/50 hover:brightness-110 md:gap-2.5 md:px-4 md:py-3.5 md:text-sm md:tracking-[0.12em]"
            >
              <CalendarCheck className="h-4 w-4 shrink-0" />
              {ui.heroCta3}
            </button>

            {/* WhatsApp — verde */}
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-[#25D366]/50 bg-[#25D366]/10 px-3 py-3 text-[11px] font-bold tracking-wide text-[#25D366] shadow-md transition-all duration-200 hover:border-[#25D366]/80 hover:bg-[#25D366]/20 md:gap-2.5 md:px-4 md:py-3.5 md:text-sm"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              {ui.heroCta2}
            </a>

            {/* Ver el programa — outline blanco */}
            <button
              type="button"
              onClick={scrollToPrograma}
              className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/[0.06] px-3 py-3 text-[11px] font-semibold tracking-wide text-white/90 backdrop-blur-sm transition-all duration-200 hover:border-white/50 hover:bg-white/[0.12] md:px-4 md:py-3.5 md:text-sm"
            >
              {ui.heroCta1}
              <ChevronDown className="h-4 w-4 shrink-0 animate-bounce" />
            </button>

            {/* Agendar cita — agenda pública para viajeros internacionales */}
            <a
              href={CALL_BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 w-full items-center justify-center gap-2 rounded-xl border border-[#F5D78A]/60 bg-[#0A0A0F]/45 px-3 py-3 text-[11px] font-bold tracking-wide text-[#F5D78A] shadow-md backdrop-blur-sm transition-all duration-200 hover:border-[#F5D78A] hover:bg-[#F5D78A]/15 md:gap-2.5 md:px-4 md:py-3.5 md:text-sm"
            >
              <CalendarClock className="h-4 w-4 shrink-0" />
              {ui.heroCta4}
            </a>

          </div>
        </div>
      </div>
    </section>
  );
}
