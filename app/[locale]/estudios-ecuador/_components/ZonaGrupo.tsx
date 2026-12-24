import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import type { Dia } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { rangoDias, type ZonaId } from '../_lib/zonas';
import { DiaFila } from './DiaFila';
import { RevealLi } from './RevealLi';

interface Props {
  zona: ZonaId;
  dias: Dia[];
  lang: PageLang;
  ui: UiStrings;
  foto?: string;
}

/** Un bloque de dias consecutivos de una zona. Abierto al inicio; foto opcional al inicio del bloque. */
export function ZonaGrupo({ zona, dias, lang, ui, foto }: Props) {
  const nombre = ui.zonas[zona];
  const numeros = dias.map((d) => d.day);
  const rango = lang === 'zh' ? `第 ${rangoDias(numeros)} 天` : `${numeros.length > 1 ? ui.dayPlural : ui.day} ${rangoDias(numeros)}`;
  const cuenta = lang === 'zh' ? `${numeros.length} 天` : `${numeros.length} ${numeros.length === 1 ? ui.dayCountOne : ui.dayCountMany}`;
  return (
    <details className="group">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-7 sm:px-8 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[10px] uppercase tracking-[0.2em] text-[#C9A84C]">
            {rango} · {cuenta}
          </span>
          <span className="mt-2 block font-serif text-2xl font-bold tracking-tight text-[#D4D4D4]">{nombre}</span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-[#6B6B6B] transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
      </summary>
      {foto && (
        <div className="relative mx-6 mb-4 h-48 overflow-hidden rounded-2xl border border-white/8 sm:mx-8">
          <Image src={foto} alt={nombre} fill loading="lazy" sizes="(max-width: 768px) 100vw, 900px" className="object-cover" />
        </div>
      )}
      <ol className="divide-y divide-white/8 border-t border-white/8">
        {dias.map((d, i) => (
          <RevealLi key={d.day} delay={Math.min(i, 6) * 0.05}>
            <DiaFila dia={d} lang={lang} ui={ui} />
          </RevealLi>
        ))}
      </ol>
    </details>
  );
}
