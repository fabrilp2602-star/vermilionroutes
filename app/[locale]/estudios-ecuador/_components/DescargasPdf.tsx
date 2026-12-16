import { Download } from 'lucide-react';
import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';

const DOWNLOAD_STYLE = {
  lujo: {
    card: 'border-[#C9A84C]/60 bg-gradient-to-r from-[#F5D78A] via-[#C9A84C] to-[#B8860B] text-[#0A0A0F] shadow-[0_12px_30px_rgba(201,168,76,0.18)]',
    label: 'text-[#0A0A0F]/70',
    icon: 'border-[#0A0A0F]/25 bg-black/10 text-[#0A0A0F]',
  },
  valor: {
    card: 'border-white/80 bg-[#F7F7F2] text-[#0A0A0F] shadow-[0_12px_30px_rgba(255,255,255,0.08)]',
    label: 'text-[#0A0A0F]/65',
    icon: 'border-[#0A0A0F]/20 bg-black/5 text-[#0A0A0F]',
  },
  economico: {
    card: 'border-[#22C55E]/45 bg-gradient-to-b from-[#123526] via-[#0C241A] to-[#07130E] text-[#E7FBEF] shadow-[0_12px_30px_rgba(34,197,94,0.12)]',
    label: 'text-[#86EFAC]',
    icon: 'border-[#4ADE80]/45 bg-[#22C55E]/10 text-[#86EFAC]',
  },
} as const;

/** Un PDF por modalidad, visible en la propia seccion. */
export function DescargasPdf({ modalidades, lang, ui }: { modalidades: Modalidad[]; lang: PageLang; ui: UiStrings }) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {modalidades.map((m) => (
        (() => {
          const style = DOWNLOAD_STYLE[m.archivo];
          return (
        <a
          key={m.id}
          href={`/estudios/Vermilion_Estudios_Ecuador_${m.archivo}_${lang === 'zh' ? 'zh' : 'es'}.pdf`}
          download
          className={`flex h-24 min-h-0 cursor-pointer items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300 hover:-translate-y-1 hover:brightness-105 ${style.card}`}
        >
          <span className="min-w-0">
            <span className={`block text-[10px] uppercase tracking-[0.2em] ${style.label}`}>{ui.downloadLabel}</span>
            <span className="mt-1 block truncate font-serif text-base font-semibold">{m.nombre[lang]}</span>
            {/* Los PDF existen solo en espanol y chino; el ingles descarga la version en espanol. */}
          </span>
          <span className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${style.icon}`}>
            <Download className="h-4 w-4" aria-hidden="true" />
          </span>
        </a>
          );
        })()
      ))}
    </div>
  );
}
