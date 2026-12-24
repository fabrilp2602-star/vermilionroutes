'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { Gem, Compass, Leaf } from 'lucide-react';
import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { ItinerarioDias } from './ItinerarioDias';
import { ItinerarioResumen } from './ItinerarioResumen';
import { ServiciosLista } from './ServiciosLista';
import { DescargasPdf } from './DescargasPdf';
import { EstudiosAudioShowcase } from './EstudiosAudioShowcase';
import { ReservaEstudioModal } from './ReservaEstudioModal';

/* ── Colores por modalidad para los botones del selector ── */
const MINI_COLOR: Record<Modalidad['archivo'], {
  grad: string; badge: string; ring: string; activeBg: string; inactiveBg: string; border: string;
}> = {
  lujo: {
    grad:       'from-[#F5D78A] via-[#C9A84C] to-[#B8860B]',
    badge:      'border-[#C9A84C]/60 bg-[#C9A84C]/20 text-[#F5D78A]',
    ring:       'ring-[#D4AF37]/80',
    activeBg:   'bg-gradient-to-r from-[#F5D78A] via-[#C9A84C] to-[#B8860B]',
    inactiveBg: 'bg-gradient-to-b from-[#C9A84C]/18 via-[#B8860B]/10 to-[#8B6914]/6 hover:from-[#C9A84C]/28 hover:via-[#B8860B]/18',
    border:     'border-[#C9A84C]/50',
  },
  valor: {
    grad:       'from-[#A7F3D0] via-[#10B981] to-[#064E3B]',
    badge:      'border-[#10B981]/50 bg-[#10B981]/10 text-[#A7F3D0]',
    ring:       'ring-[#10B981]/60',
    activeBg:   'bg-[#F7F7F2]',
    inactiveBg: 'bg-[#10B981]/[0.04] hover:bg-[#10B981]/[0.08]',
    border:     'border-white/10',
  },
  economico: {
    grad:       'from-[#86EFAC] via-[#22C55E] to-[#166534]',
    badge:      'border-[#4ADE80]/40 bg-[#4ADE80]/10 text-[#86EFAC]',
    ring:       'ring-[#4ADE80]/50',
    activeBg:   'bg-gradient-to-b from-[#22C55E]/20 via-[#16A34A]/12 to-[#166534]/6',
    inactiveBg: 'bg-[#22C55E]/[0.04] hover:bg-[#22C55E]/[0.08]',
    border:     'border-white/10',
  },
};

const ICON_MAP: Record<Modalidad['archivo'], ReactNode> = {
  lujo:      <Gem className="h-3.5 w-3.5" />,
  valor:     <Compass className="h-3.5 w-3.5" />,
  economico: <Leaf className="h-3.5 w-3.5" />,
};

interface Props {
  modalidades: Modalidad[];
  lang: PageLang;
  ui: UiStrings;
  notice: { title: string; body: string };
}

export function EstudiosProgram({ modalidades, lang, ui, notice }: Props) {
  const [selectedId, setSelectedId] = useState(modalidades[0].id);
  const [reservaOpen, setReservaOpen] = useState(false);
  const mod = modalidades.find((m) => m.id === selectedId) ?? modalidades[0];

  /* Escucha el evento que dispara el botón "Reservar" del hero */
  useEffect(() => {
    const handler = () => setReservaOpen(true);
    window.addEventListener('estudios:openReserva', handler);
    return () => window.removeEventListener('estudios:openReserva', handler);
  }, []);

  return (
    <div className="space-y-12 md:space-y-20">
      <section aria-labelledby="estudios-itinerario" className="rounded-none border-0 bg-transparent p-0 md:rounded-3xl md:border md:border-white/8 md:bg-white/[0.02] md:p-8 lg:p-10">
        {/* Cabecera: título + 3 mini-tarjetas de modalidad siempre visibles */}
        <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1.5">
            <h2 id="estudios-itinerario" className="font-serif text-2xl font-bold tracking-tight text-[#D4D4D4] md:text-4xl">
              {ui.itineraryTitle}
            </h2>
            <p className="text-xs text-[#A9A9A9] md:text-sm">{ui.itineraryHint}</p>
          </div>

          {/* Selector: tres botones compactos, sin precios ni tarjetas agrupadas */}
          <div className="grid w-full shrink-0 grid-cols-1 gap-2 md:w-auto md:grid-cols-3 md:gap-3">
            {modalidades.map((m) => {
              const mc = MINI_COLOR[m.archivo];
              const active = m.id === selectedId;
              const isLuxury = m.archivo === 'lujo';
              const isPremium = m.archivo === 'valor';
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`group flex min-h-12 w-full min-w-0 items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-center transition-all duration-200 md:min-w-[112px] md:w-auto md:gap-2 md:px-4 md:py-3
                    ${mc.border}
                    ${active ? `${mc.activeBg} ring-2 ring-offset-1 ring-offset-[#0A0A0F] ${mc.ring}` : mc.inactiveBg}`}
                >
                  {isLuxury ? (
                    <Gem className={`h-5 w-5 shrink-0 ${active ? 'text-[#0A0A0F]' : 'text-[#F5D78A]'}`} aria-hidden="true" />
                  ) : (
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${mc.badge} ${active && isPremium ? 'border-[#0A0A0F]/25 bg-black/5 text-[#0A0A0F]' : ''}`}>
                      {ICON_MAP[m.archivo]}
                    </span>
                  )}
                  <span className={`text-[9px] font-black uppercase tracking-[0.08em] md:text-[10px] md:tracking-[0.14em] ${active && (isLuxury || isPremium) ? 'text-[#0A0A0F]' : `bg-gradient-to-r ${mc.grad} bg-clip-text text-transparent`}`}>
                    {m.nombre[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Info dinámica de la modalidad activa */}
        <EstudiosAudioShowcase modalidad={mod} lang={lang} />
        <ItinerarioResumen modalidad={mod} lang={lang} ui={ui} />
        <ItinerarioDias modalidad={mod} lang={lang} ui={ui} />
      </section>

      <section aria-labelledby="estudios-servicios" className="space-y-8">
        <h2 id="estudios-servicios" className="text-center font-serif text-3xl font-bold tracking-tight text-[#D4D4D4] sm:text-4xl">{ui.servicesTitle}</h2>
        <ServiciosLista incluidos={mod.incluidos[lang]} excluidos={mod.excluidos[lang]} ui={ui} />
      </section>

      <section aria-labelledby="estudios-pdf" className="rounded-3xl border border-[#C9A84C]/25 bg-white/[0.03] p-6 sm:p-8 lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.7fr)] lg:items-center lg:gap-10">
        <div className="space-y-2">
          <h2 id="estudios-pdf" className="font-serif text-2xl font-bold tracking-tight text-[#D4D4D4]">{ui.downloadsTitle}</h2>
          <p className="text-sm text-[#A9A9A9]">{ui.downloadsHint}</p>
        </div>
        <DescargasPdf modalidades={modalidades} lang={lang} ui={ui} />
      </section>

      <aside aria-label={notice.title} className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
        <p className="text-[10px] uppercase tracking-[0.2em] text-[#C9A84C]">{notice.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-[#A9A9A9]">{notice.body}</p>
      </aside>

      {/* Modal de reserva — abierto desde el hero o desde las tarjetas */}
      <ReservaEstudioModal
        open={reservaOpen}
        onClose={() => setReservaOpen(false)}
        modalidad={mod}
        lang={lang}
        ui={ui}
      />
    </div>
  );
}
