'use client';

import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { formatUsd } from '../_lib/format';

interface Props {
  modalidades: Modalidad[];
  selectedId: string;
  onSelect: (id: string) => void;
  lang: PageLang;
  ui: UiStrings;
}

/** Columna izquierda: nombre y precio de cada modalidad. La activa se resalta. */
export function ModalidadSelector({ modalidades, selectedId, onSelect, lang, ui }: Props) {
  return (
    <div className="flex flex-col gap-3" role="radiogroup" aria-label={ui.selectorTitle}>
      {modalidades.map((m) => {
        const active = m.id === selectedId;
        return (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(m.id)}
            className={`flex cursor-pointer flex-col justify-between rounded-2xl border px-5 py-[26px] text-left transition-all duration-300 ${
              active
                ? 'border-[#C9A84C] bg-white/[0.06] shadow-[0_0_0_1px_rgba(201,168,76,0.25)]'
                : 'border-white/10 bg-white/[0.02] hover:border-[#C9A84C]/40'
            }`}
          >
            <span className="font-serif text-xl font-bold tracking-tight text-[#D4D4D4]">{m.nombre[lang]}</span>
            <span className={`mt-1.5 text-[11px] leading-snug transition-colors ${active ? 'text-[#A9A9A9]' : 'text-[#6B6B6B]'}`}>{m.tagline[lang]}</span>
            <span className="mt-5 flex items-baseline gap-2">
              <span className="font-serif text-xl font-bold bg-gradient-to-r from-[#F5D78A] via-[#C9A84C] to-[#B8860B] bg-clip-text text-transparent">
                {formatUsd(m.precioUSD)}
              </span>
              <span className="text-xs text-[#6B6B6B]">{ui.perPerson}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
