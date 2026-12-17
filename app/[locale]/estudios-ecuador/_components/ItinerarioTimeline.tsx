'use client';

import Image from 'next/image';
import { Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Modalidad, Dia } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { STUDY_PERIODS } from '../_lib/i18n';
import { zonaDelDia } from '../_lib/zonas';

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
  ui: UiStrings;
}

interface DayImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  credit?: {
    author: string;
    authorUrl: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
  };
}

interface ImageRule {
  pattern: RegExp;
  candidates: DayImage[];
}

interface TimelineActivity {
  day: Dia;
  period?: string;
}

const CONTENT_LANG: Record<PageLang, 'es' | 'en' | 'zh'> = {
  es: 'es', en: 'en', zh: 'zh', fr: 'en', de: 'en', it: 'en', pt: 'en', ja: 'en',
};

function normalizePlace(value: string): string {
  return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function localizePeriod(period: string | undefined, lang: PageLang): string | undefined {
  if (!period) return undefined;
  const normalized = normalizePlace(period);
  const key = /^(morning|manana|上午|午前)$/.test(normalized) ? 'morning'
    : /^(afternoon|tarde|下午|午後)$/.test(normalized) ? 'afternoon'
      : /^(evening|night|noche|晚上|夜)$/.test(normalized) ? 'evening' : null;
  return key ? STUDY_PERIODS[lang][key] : period;
}

function activityTitle(base: string, text: string, index: number, count: number): string {
  const parts = base.split(/\s*\/\s*/).map((part) => part.trim()).filter(Boolean);
  if (count > 1 && parts.length === count) return parts[index];
  const firstSentence = text.split(/[.!?。]/, 1)[0].trim();
  return firstSentence.length > 2 && firstSentence.length <= 48 ? firstSentence : base;
}

function splitTimedText(text: string, lang: PageLang): { period: string; text: string }[] {
  const contentLang = CONTENT_LANG[lang];
  const expressions: Record<'es' | 'en' | 'zh', { key: string; label: string; pattern: RegExp }[]> = {
    es: [
      { key: 'Mañana', label: 'Mañana', pattern: /(?:^|\s)(?:por la mañana|mañana)\s*[,;:·]?\s*/i },
      { key: 'Tarde', label: 'Tarde', pattern: /(?:^|\s)(?:después del almuerzo(?: local)?|por la tarde|tarde)\s*[,;:·]?\s*/i },
      { key: 'Noche', label: 'Noche', pattern: /(?:^|\s)(?:por la noche|noche)\s*[,;:·]?\s*/i },
    ],
    en: [
      { key: 'Morning', label: 'Morning', pattern: /(?:^|\s)(?:in the morning|morning)\s*[,;:·]?\s*/i },
      { key: 'Afternoon', label: 'Afternoon', pattern: /(?:^|\s)(?:after lunch|in the afternoon|afternoon)\s*[,;:·]?\s*/i },
      { key: 'Evening', label: 'Evening', pattern: /(?:^|\s)(?:in the evening|evening)\s*[,;:·]?\s*/i },
    ],
    zh: [
      { key: '上午', label: '上午', pattern: /(?:^|\s)(?:今天早上|上午)\s*[:：·]?\s*/ },
      { key: '下午', label: '下午', pattern: /(?:^|\s)(?:当地午餐后|午餐后|下午)\s*[:：·]?\s*/ },
      { key: '晚上', label: '晚上', pattern: /(?:^|\s)晚上\s*[:：·]?\s*/ },
    ],
  };
  const markers = expressions[contentLang]
    .flatMap((item) => {
      const match = item.pattern.exec(text);
      return match ? [{ index: match.index + match[0].length, period: item.label, end: match.index }] : [];
    })
    .sort((a, b) => a.end - b.end);
  if (markers.length === 0) return [{ period: '', text: text.trim() }];
  const leadingText = text.slice(0, markers[0].end).trim();
  const timedParts = markers.map((marker, index) => ({
    period: marker.period,
    text: text.slice(marker.index, markers[index + 1]?.end ?? text.length).trim(),
  })).filter((item) => item.text.length > 0);
  return leadingText ? [{ period: '', text: leadingText }, ...timedParts] : timedParts;
}

function activitiesForDay(day: Dia, lang: PageLang): TimelineActivity[] {
  const contentLang = CONTENT_LANG[lang];
  const blocks = day[contentLang].bloques;
  const activities: { title: string; period?: string; text: string }[] = [];
  for (const block of blocks) {
    const continuation = /^(?:continuación|continuation|继续)\s*[:：·]/i.test(block.titulo);
    const continuationPlace = block.titulo.replace(/^(?:continuación|continuation|继续)\s*[:：·]\s*/i, '').trim();
    const titlePeriod = /^(mañana|tarde|noche|morning|afternoon|evening|上午|下午|晚上)\s*[:：·]\s*/i.exec(block.titulo);
    const title = block.titulo.replace(/^(?:continuación|continuation|继续)\s*[:：·]\s*/i, '').replace(/^(?:mañana|tarde|noche|morning|afternoon|evening|上午|下午|晚上)\s*[:：·]\s*/i, '').trim();
    const chunks = splitTimedText(block.texto, contentLang);
    const previous = activities[activities.length - 1];
    const samePlace = continuation && previous && normalizePlace(`${previous.title} ${previous.text}`).includes(normalizePlace(continuationPlace));
    if (samePlace) {
      previous.text += ` ${chunks.map((item) => item.text).join(' ')}`;
      continue;
    }
    if (chunks.length > 1) {
      chunks.forEach((chunk, index) => activities.push({
        title: activityTitle(title, chunk.text, index, chunks.length),
        period: chunk.period || titlePeriod?.[1],
        text: chunk.text,
      }));
    } else if (titlePeriod || chunks[0]?.period) {
      const text = chunks[0]?.text ?? block.texto;
      activities.push({ title: activityTitle(title, text, 0, 1), period: titlePeriod?.[1] ?? chunks[0]?.period, text });
    } else {
      activities.push({ title, period: continuation ? previous?.period : undefined, text: chunks[0]?.text ?? block.texto });
    }
  }
  if (!activities.length) return [{ day }];
  return activities.map((activity) => {
    const section = { ...day[contentLang], bloques: [{ titulo: activity.title, texto: activity.text }] };
    return {
      period: localizePeriod(activity.period, lang),
      day: { ...day, date: '', [contentLang]: section, [lang]: section },
    };
  });
}

const IMAGE_RULES: ImageRule[] = [
  { pattern: /papallacta|termas|thermal/, candidates: [
    { src: '/images/tours/16-9/papallacta-laguna-16-9.webp', alt: 'Laguna de Papallacta' },
    { src: '/images/tours/16-9/papallacta-lagunas-paramo-16-9.webp', alt: 'Páramo de Papallacta' },
    { src: '/images/tours/16-9/papallacta-volcan-16-9.webp', alt: 'Volcán cercano a Papallacta' },
  ] },
  { pattern: /mitad del mundo|intinan|ecuatorial|赤道纪念碑|赤道线/, candidates: [
    {
      src: '/images/tours/16-9/mitad-del-mundo-16-9.webp',
      alt: 'Monumento de la Mitad del Mundo en Ecuador',
    },
  ] },
  { pattern: /panecillo|virgen de quito|面包山|基多圣母/, candidates: [
    {
      src: '/images/tours/landmarks/el-panecillo-quito.jpg',
      alt: 'Virgen de El Panecillo en Quito',
      width: 1280,
      height: 854,
      credit: {
        author: 'Maros Mraz',
        authorUrl: 'https://commons.wikimedia.org/wiki/User:Maros',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:El_Panecillo,_Quito_-_1.jpg',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      },
    },
  ] },
  { pattern: /quito|colonial|compañía|compania|san francisco|panecillo/, candidates: [
    { src: '/images/tours/16-9/quito-iglesia-la-compania-16-9.webp', alt: 'Iglesia de La Compañía en Quito' },
    { src: '/images/tours/16-9/quito-iglesia-de-san-francisco-16-9.webp', alt: 'Iglesia de San Francisco en Quito' },
    { src: '/images/tours/16-9/quito-colonial-16-9.webp', alt: 'Centro histórico de Quito' },
  ] },
  { pattern: /otavalo|mercado|calera|comunit/, candidates: [
    { src: '/images/tours/16-9/otavalo-market-16-9.webp', alt: 'Mercado de Otavalo' },
    { src: '/images/tours/16-9/otavalo-market-16-9.1.webp', alt: 'Artesanías de Otavalo' },
    { src: '/images/tours/16-9/otavalo-peguche-16-9.webp', alt: 'Peguche y Otavalo' },
  ] },
  { pattern: /cotopaxi/, candidates: [
    { src: '/images/tours/16-9/cotopaxi-volcano-16-9.webp', alt: 'Volcán Cotopaxi' },
    { src: '/images/tours/16-9/cotopaxi-volcano-16-9.1.webp', alt: 'Paisaje del Cotopaxi' },
  ] },
  { pattern: /chimborazo/, candidates: [
    { src: '/images/tours/16-9/chimborazo-volcano-16-9.webp', alt: 'Volcán Chimborazo' },
    { src: '/images/tours/16-9/chimborazo-volcano-16-9.2.webp', alt: 'Reserva del Chimborazo' },
  ] },
  { pattern: /baños|banos|pailón|pailon/, candidates: [
    { src: '/images/tours/16-9/pailon-del-diablo-16-9.webp', alt: 'Pailón del Diablo' },
  ] },
  { pattern: /quilotoa/, candidates: [
    { src: '/images/tours/16-9/laguna-quilotoa-16-9.webp', alt: 'Laguna del Quilotoa' },
  ] },
  { pattern: /amazon|tena|selva|canoa|paikawe|cuyabeno/, candidates: [
    { src: '/images/tours/16-9/amazon-river-16-9.webp', alt: 'Río de la Amazonía ecuatoriana' },
    { src: '/images/tours/16-9/amazon-cuyabeno-16-9.webp', alt: 'Reserva amazónica de Cuyabeno' },
    { src: '/images/tours/16-9/amazon-nutria-16-9.webp', alt: 'Fauna de la Amazonía' },
  ] },
  { pattern: /baltra/, candidates: [
    { src: '/images/tours/16-9/galapagos-baltra-island-16-9.webp', alt: 'Isla Baltra' },
  ] },
  { pattern: /isabela|sierra negra|punta moreno|bahía elizabeth|bahia elizabeth|elizabeth bay|bahía urbina|bahia urbina/, candidates: [
    { src: '/images/tours/16-9/galapagos-isabela-island-16-9.webp', alt: 'Isla Isabela' },
    { src: '/images/tours/16-9/galapagos-isabela-island-16-9.1.webp', alt: 'Costa de Isabela' },
  ] },
  { pattern: /tintorera/, candidates: [
    { src: '/images/tours/16-9/galapagos-tintoreras16-9.webp', alt: 'Tintoreras' },
  ] },
  { pattern: /grietas/, candidates: [
    { src: '/images/tours/16-9/galapagos-las-grietas-16-9.webp', alt: 'Las Grietas' },
  ] },
  { pattern: /flamingo/, candidates: [
    { src: '/images/tours/16-9/galapagos-flamenco-isabela-16-9.webp', alt: 'Flamencos de Galápagos' },
  ] },
  { pattern: /santa fe|pinzón|pinzon/, candidates: [
    { src: '/images/tours/16-9/santa-fe-island-16-9.webp', alt: 'Isla Santa Fe' },
  ] },
  { pattern: /tortuga|santa cruz|charles darwin/, candidates: [
    { src: '/images/tours/16-9/galapagos-tortuga-gigante-16-9.webp', alt: 'Tortugas gigantes' },
    { src: '/images/tours/16-9/galapagos-tortuga-gigante-16-9.1.webp', alt: 'Tortuga gigante de Galápagos' },
    { src: '/images/tours/16-9/galapagos-tortuga-gigante-rostro-16-9.webp', alt: 'Rostro de tortuga gigante' },
  ] },
  { pattern: /piquero|patas azules/, candidates: [
    { src: '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.webp', alt: 'Piquero de patas azules' },
    { src: '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.1.webp', alt: 'Piqueros de Galápagos' },
  ] },
];

function imagesForDay(day: Dia, lang: PageLang, usedImages: Set<string>): DayImage[] {
  const searchable = day[lang].bloques.flatMap((block) => [block.titulo, block.texto]).join(' ').toLowerCase();

  const selected: DayImage[] = [];
  for (const rule of IMAGE_RULES) {
    if (!rule.pattern.test(searchable)) continue;
    const candidate = rule.candidates.find((image) => !usedImages.has(image.src));
    if (candidate) {
      selected.push(candidate);
      usedImages.add(candidate.src);
    }
    if (selected.length === 2) break;
  }
  return selected;
}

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
      {lodging && <div className={chipClass}><dt className="shrink-0 text-[#C9A84C]">{ui.lodgingLabel}:</dt><dd className="text-[#A9A9A9]">{lodging}</dd></div>}
      {meals && <div className={chipClass}><dt className="shrink-0 text-[#C9A84C]">{ui.mealsLabel}:</dt><dd className="text-[#A9A9A9]">{meals}</dd></div>}
      <div className={chipClass}><dt className="shrink-0 text-[#C9A84C]">{ui.transportLabel}:</dt><dd className="text-[#A9A9A9]">{ui.transportValue}</dd></div>
    </dl>
  );
}

function DayText({ day, lang, ui, period }: { day: Dia; lang: PageLang; ui: UiStrings; period?: string }) {
  return (
    <article className="min-w-0 rounded-2xl border border-white/8 bg-[#0d0d12] p-4 shadow-[0_16px_50px_rgba(0,0,0,0.18)] md:p-7">
      <DayMeta day={day} lang={lang} ui={ui} period={period} />
      <div className="mt-6">
        <DayTitles day={day} lang={lang} />
        <DayBody day={day} lang={lang} />
      </div>
      <DayChips day={day} lang={lang} ui={ui} />
    </article>
  );
}

export function ItinerarioTimeline({ modalidad, lang, ui }: Props) {
  const usedImages = new Set<string>();
  const timeline = modalidad.dias.flatMap((source) => activitiesForDay(source, lang));

  return (
    <ol key={modalidad.id} className="relative space-y-8 py-3 md:space-y-16 md:py-4">
      <span aria-hidden="true" className="pointer-events-none absolute bottom-8 left-3.5 top-8 block w-px bg-[#C9A84C]/30 md:left-1/2" />
      {timeline.map(({ day, period }, index) => {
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
            <span aria-hidden="true" className="absolute left-2 top-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0A0A0F] bg-[#C9A84C] text-[10px] font-black text-[#0A0A0F] md:left-1/2 md:top-6 md:h-8 md:w-8 md:-translate-x-1/2 md:text-xs">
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
              <DayText day={day} lang={lang} ui={ui} period={period} />
            </div>
            <article className="order-1 min-w-0 rounded-2xl border border-white/8 bg-[#0d0d12] p-4 shadow-[0_16px_50px_rgba(0,0,0,0.18)] md:hidden">
              <div className="mb-4 pl-10">
                <DayMeta day={day} lang={lang} ui={ui} period={period} />
                <div className="mt-4"><DayTitles day={day} lang={lang} /></div>
              </div>
              <div className="space-y-4">
                {image ? <DayImageFigure image={image} ui={ui} /> : <div className="flex min-h-24 items-center justify-center rounded-xl border border-white/10 text-[#C9A84C]"><Compass aria-hidden="true" /></div>}
                <DayBody day={day} lang={lang} />
              </div>
              <DayChips day={day} lang={lang} ui={ui} />
            </article>
          </motion.li>
        );
      })}
    </ol>
  );
}
