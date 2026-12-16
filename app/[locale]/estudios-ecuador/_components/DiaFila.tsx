import type { Dia } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';

const SIN_DATO = '—';

/** Un dia completo: etiqueta y fecha, bloques del PDF (titulo y texto justificado) y alojamiento/comidas. */
export function DiaFila({ dia, lang, ui }: { dia: Dia; lang: PageLang; ui: UiStrings }) {
  const texto = dia[lang];
  const etiqueta = lang === 'zh' ? `第 ${dia.day} 天` : `${ui.day} ${dia.day}`;
  const alojamiento = texto.alojamiento && texto.alojamiento !== SIN_DATO ? texto.alojamiento : null;
  const comidas = texto.comidas && texto.comidas !== SIN_DATO ? texto.comidas : null;
  return (
    <article className="px-6 py-8 sm:px-10">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/8 pb-4">
        <span className="text-[11px] uppercase tracking-[0.2em] text-[#C9A84C]">{etiqueta}</span>
        <span className="text-[11px] tracking-wide text-[#6B6B6B]">{dia.date}</span>
      </header>
      <div className="mt-6 space-y-7">
        {texto.bloques.map((b, i) => (
          <section key={i} className="space-y-3">
            <h3 className="font-serif text-lg font-semibold leading-snug text-[#E8D9A6]">{b.titulo}</h3>
            <p className="hyphens-auto text-[15px] leading-7 text-[#CFCFCF] [text-align:justify]" lang={lang}>
              {b.texto}
            </p>
          </section>
        ))}
      </div>
      {(alojamiento || comidas) && (
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/8 pt-4 text-xs leading-relaxed">
          {alojamiento && (
            <div className="flex gap-2">
              <dt className="text-[#C9A84C]">{ui.lodgingLabel}:</dt>
              <dd className="text-[#A9A9A9]">{alojamiento}</dd>
            </div>
          )}
          {comidas && (
            <div className="flex gap-2">
              <dt className="text-[#C9A84C]">{ui.mealsLabel}:</dt>
              <dd className="text-[#A9A9A9]">{comidas}</dd>
            </div>
          )}
        </dl>
      )}
    </article>
  );
}
