'use client';

import Image from 'next/image';
import { Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Modalidad, Dia } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { activitiesForDay } from '../_lib/activities';
import { stayLink } from '@/data/stays';
import { zonaDelDia } from '../_lib/zonas';

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
  ui: UiStrings;
}

import { imagesForDay, type DayImage } from '../_lib/activityImages';

function DayMeta({ day, lang, ui, period }: { day: Dia; lang: PageLang; ui: UiStrings; period?: string }) {
  const zone = zonaDelDia(day);
  return (
    <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/8 pb-4">
      <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9A84C]">
        {lang === 'zh' ? `第 ${day.day} 天` : `${ui.day} ${day.day}`}
      </span>
      {period && <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8D9A6]">{period}</span>}
      <span className="ml-auto text-[10px] uppercase tracking-[0.16em] text-[#8A8A8A]">{ui.zonas[zone]}</span>
    </header>
  );
}

function DayTitles({ day, lang }: { day: Dia; lang: PageLang }) {
  return (
    <div className="space-y-3">
      {day[lang].bloques.map((block, index) => (
        <h3 key={`${day.day}-title-${index}`} className="font-serif text-base font-semibold leading-snug text-[#E8D9A6] md:text-lg">
          {block.titulo}
        </h3>
      ))}
    </div>
  );
}

function DayBody({ day, lang }: { day: Dia; lang: PageLang }) {
  return (
    <div className="space-y-7">
      {day[lang].bloques.map((block, index) => (
        <p key={`${day.day}-body-${index}`} className="hyphens-auto text-[13px] leading-6 text-[#CFCFCF] [text-align:justify] md:text-[15px] md:leading-7" lang={lang}>
          {block.texto}
        </p>
      ))}
    </div>
  );
}

function DayImageFigure({ image, ui }: { image: DayImage; ui: UiStrings }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-white/10 bg-[#111118]">
      <Image src={image.src} alt={image.alt} width={image.width ?? 1600} height={image.height ?? 900} sizes="(min-width: 768px) 42vw, 100vw" className="block h-auto w-full object-contain" />
      {image.credit && (
        <figcaption className="px-2 pb-2 pt-1 text-[10px] leading-4 text-[#8A8A8A]">
          {ui.photoCredit}: <a href={image.credit.authorUrl} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] underline-offset-2 hover:underline">{image.credit.author}</a>{' · '}
          <a href={image.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] underline-offset-2 hover:underline">Wikimedia Commons</a>{' · '}
          <a href={image.credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] underline-offset-2 hover:underline">{image.credit.license}</a>
        </figcaption>
      )}
    </figure>
  );
}

function DayChips({ day, lang, ui }: { day: Dia; lang: PageLang; ui: UiStrings }) {
  const text = day[lang];
  const lodging = text.alojamiento && text.alojamiento !== '—' ? text.alojamiento : null;
  const meals = text.comidas && text.comidas !== '—' ? text.comidas : null;
  const chipClass = 'inline-flex max-w-full items-start gap-1.5 rounded-full border border-[#C9A84C]/20 bg-[#C9A84C]/[0.06] px-3 py-1.5 text-[11px] leading-4';

  return (
    <dl className="mt-6 flex flex-wrap gap-2 border-t border-white/8 pt-4">
      {lodging && <div className={chipClass}><dt className="shrink-0 text-[#C9A84C]">{ui.lodgingLabel}:</dt><dd className="text-[#A9A9A9]">{stayLink(lang,lodging) ? <a className="underline underline-offset-4" href={stayLink(lang,lodging)}>{lodging} ↗</a> : lodging}</dd></div>}
      {meals && <div className={chipClass}><dt className="shrink-0 text-[#C9A84C]">{ui.mealsLabel}:</dt><dd className="text-[#A9A9A9]">{meals}</dd></div>}
      <div className={chipClass}><dt className="shrink-0 text-[#C9A84C]">{ui.transportLabel}:</dt><dd className="text-[#A9A9A9]">{ui.transportValue}</dd></div>
    </dl>
  );
}

function DayText({ day, lang, ui, period, last }: { last?: boolean; day: Dia; lang: PageLang; ui: UiStrings; period?: string }) {
  return (
    <article className="min-w-0 rounded-2xl border border-white/8 bg-[#0d0d12] p-4 shadow-[0_16px_50px_rgba(0,0,0,0.18)] md:p-7">
      <DayMeta day={day} lang={lang} ui={ui} period={period} />
      <div className="mt-6">
        <DayTitles day={day} lang={lang} />
        <DayBody day={day} lang={lang} />
      </div>
      {last && <DayChips day={day} lang={lang} ui={ui} />}
    </article>
  );
}

export function ItinerarioTimeline({ modalidad, lang, ui }: Props) {
  const usedImages = new Set<string>();
  const timeline = modalidad.dias.flatMap((source) => activitiesForDay(source, lang));

  return (
    <ol key={modalidad.id} className="relative space-y-8 py-3 md:space-y-16 md:py-4">
      <span aria-hidden="true" className="pointer-events-none absolute bottom-8 left-3.5 top-8 block w-px bg-[#C9A84C]/30 md:left-1/2" />
      {timeline.map(({ day, period, last }, index) => {
        const imageLeft = index % 2 === 0;
        const images = imagesForDay(day, lang, usedImages);
        const image = images[0];
        const imageSlot = imageLeft ? 'md:col-start-1' : 'md:col-start-3';
        const textSlot = imageLeft ? 'md:col-start-3' : 'md:col-start-1';

        return (
          <motion.li
            key={`${day.day}-${period ?? 'full'}-${index}`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.22, margin: '-8% 0px -8% 0px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative grid grid-cols-1 gap-4 pl-10 pt-5 md:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] md:items-center md:gap-0 md:pl-0 md:pt-0"
          >
            <span aria-hidden="true" className="absolute left-0 top-5 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0A0A0F] bg-[#C9A84C] text-[10px] font-black text-[#0A0A0F] md:left-1/2 md:top-1/2 md:h-10 md:w-10 md:-translate-x-1/2 md:-translate-y-1/2 md:text-sm">
              {day.day}
            </span>
            <div className={`hidden w-full self-center md:row-start-1 md:block ${imageSlot}`}>
              {image ? (
                <DayImageFigure image={image} ui={ui} />
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-6 py-10 text-center text-[#C9A84C]">
                  <Compass className="h-8 w-8" aria-hidden="true" />
                  <span className="text-[10px] uppercase tracking-[0.18em]">{ui.zonas[zonaDelDia(day)]}</span>
                </div>
              )}
            </div>
            <div className={`hidden md:row-start-1 md:block ${textSlot}`}>
              <DayText last={last} day={day} lang={lang} ui={ui} period={period} />
            </div>
            <article className="order-1 min-w-0 rounded-2xl border border-white/8 bg-[#0d0d12] p-4 shadow-[0_16px_50px_rgba(0,0,0,0.18)] md:hidden">
              <div className="mb-4">
                <DayMeta day={day} lang={lang} ui={ui} period={period} />
                <div className="mt-4"><DayTitles day={day} lang={lang} /></div>
              </div>
              <div className="space-y-4">
                {image ? <DayImageFigure image={image} ui={ui} /> : <div className="flex min-h-24 items-center justify-center rounded-xl border border-white/10 text-[#C9A84C]"><Compass aria-hidden="true" /></div>}
                <DayBody day={day} lang={lang} />
              </div>
              {last && <DayChips day={day} lang={lang} ui={ui} />}
            </article>
          </motion.li>
        );
      })}
    </ol>
  );
}
