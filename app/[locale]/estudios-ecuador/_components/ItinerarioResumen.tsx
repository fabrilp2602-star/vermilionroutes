'use client';

import { stayLink } from '@/data/stays';
import { type ReactNode } from 'react';
import { Ship, Star, Gem, Compass, Leaf } from 'lucide-react';
import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { formatUsd } from '../_lib/format';
import { EstudiosAudioShowcase } from './EstudiosAudioShowcase';

const ICON_MAP: Record<Modalidad['archivo'], ReactNode> = {
  lujo:      <Gem className="h-4 w-4" />,
  valor:     <Compass className="h-4 w-4" />,
  economico: <Leaf className="h-4 w-4" />,
};

const COLOR = {
  lujo: {
    badge: 'border-[#C9A84C]/50 bg-[#C9A84C]/10 text-[#F5D78A]',
    grad:  'from-[#F5D78A] via-[#C9A84C] to-[#B8860B]',
    glow:  'shadow-[#C9A84C]/15',
    dot:   'bg-[#C9A84C]',
    chip:  'border-[#C9A84C]/20 bg-[#C9A84C]/[0.06] text-[#D4B86A]',
  },
  valor: {
    badge: 'border-[#10B981]/50 bg-[#10B981]/10 text-[#A7F3D0]',
    grad:  'from-[#A7F3D0] via-[#10B981] to-[#064E3B]',
    glow:  'shadow-[#10B981]/15',
    dot:   'bg-[#10B981]',
    chip:  'border-[#10B981]/20 bg-[#10B981]/[0.06] text-[#86EFAC]',
  },
  economico: {
    badge: 'border-[#4ADE80]/40 bg-[#4ADE80]/8 text-[#86EFAC]',
    grad:  'from-[#86EFAC] via-[#22C55E] to-[#166534]',
    glow:  'shadow-[#22C55E]/12',
    dot:   'bg-[#22C55E]',
    chip:  'border-[#22C55E]/20 bg-[#22C55E]/[0.05] text-[#86EFAC]',
  },
} as const;

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
  ui: UiStrings;
}

/** Bloque de cabecera encima del itinerario: tagline + detalles + precio de la modalidad activa. */
export function ItinerarioResumen({ modalidad: m, lang, ui }: Props) {
  const c = COLOR[m.archivo];

  return (
    <div className="relative mb-5 rounded-2xl border border-white/8 bg-[#0d0d12] px-4 py-5 md:mb-6 md:px-8 md:py-7">
      {/* Degradado de fondo según modalidad */}
      <div className={`pointer-events-none absolute inset-0 rounded-2xl opacity-[0.04] bg-gradient-to-br ${c.grad} to-transparent`} />

      <div className="relative flex flex-col gap-4 md:flex-row md:items-start md:justify-between">

        {/* ── Columna de texto ── */}
        <div className="min-w-0 flex-1">

          {/* Badge modalidad */}
          <div className="mb-3 flex flex-wrap items-center gap-2 md:mb-4 md:gap-3">
            <span className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] ${c.badge}`}>
              {ICON_MAP[m.archivo]}
              {m.nombre[lang]}
            </span>
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.14em] text-[#C9A84C]/70">
              <Star className="h-2.5 w-2.5 fill-[#C9A84C]/50 text-[#C9A84C]/50" />
              {ui.priceValidity}
            </span>
            <EstudiosAudioShowcase modalidad={m} lang={lang} ui={ui} badgeClass={c.badge} />
          </div>

          {/* Tagline principal */}
          <p className={`font-serif text-base font-bold leading-snug md:text-xl bg-gradient-to-r ${c.grad} bg-clip-text text-transparent`}>
            {m.tagline[lang]}
          </p>

          {/* Resumen técnico */}
          <p className="mt-2 text-[13px] leading-6 text-[#8A8A8A] md:mt-2.5 md:text-sm md:leading-relaxed">{m.resumen[lang]}</p>

          {/* Chip de crucero */}
          {m.crucero && (
            <div className="mt-3 flex items-center gap-2">
              <div className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 ${c.chip}`}>
                <Ship className="h-3 w-3 shrink-0" />
                <span className="text-[11px] font-semibold">{m.crucero[lang]}</span>
              </div>
            </div>
          )}

          {/* Chips de hoteles */}
          {m.hoteles.length > 0 && (
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {m.hoteles.map((h) => (
                <a href={stayLink(lang,h)}
                  key={h}
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${c.chip}`}
                >
                  {h} ↗
                </a>
              ))}
            </div>
          )}
        </div>

        {/* ── Precio destacado ── */}
        <div className={`shrink-0 self-center rounded-xl border border-white/8 bg-white/[0.03] px-3 py-3 text-center shadow-lg ${c.glow} md:self-end md:pl-6 md:pr-4 md:py-3.5 md:text-right`}>
          <div className="md:hidden">
            <p className="font-serif text-base font-bold leading-tight">
              <span className="text-[9px] uppercase tracking-[0.2em] text-[#6B6B6B]">{ui.priceFrom}</span>{' '}
              <span className={`bg-gradient-to-r ${c.grad} bg-clip-text text-transparent`}>{formatUsd(m.precioUSD)}</span>
            </p>
            <p className="mt-0.5 text-[9px] text-[#5A5A5A]">{ui.pricePerPerson}</p>
          </div>
          <div className="hidden md:block">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#6B6B6B]">{ui.priceFrom}</p>
            <p className={`mt-1 font-serif text-lg font-bold leading-tight bg-gradient-to-r ${c.grad} bg-clip-text text-transparent`}>
              {formatUsd(m.precioUSD)}
            </p>
            <p className="mt-0.5 text-[9px] text-[#5A5A5A]">{ui.pricePerPerson}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
