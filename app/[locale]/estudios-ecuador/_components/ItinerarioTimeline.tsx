'use client';

import Image from 'next/image';
import { Compass } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Modalidad, Dia } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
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

const IMAGE_RULES: ImageRule[] = [
  { pattern: /papallacta|termas|thermal/, candidates: [
    { src: '/images/tours/16-9/papallacta-laguna-16-9.webp', alt: 'Laguna de Papallacta' },
    { src: '/images/tours/16-9/papallacta-lagunas-paramo-16-9.webp', alt: 'Páramo de Papallacta' },
    { src: '/images/tours/16-9/papallacta-volcan-16-9.webp', alt: 'Volcán cercano a Papallacta' },
  ] },
  { pattern: /mitad del mundo|intinan|ecuatorial/, candidates: [
    {
      src: '/images/tours/landmarks/mitad-del-mundo.jpg',
      alt: 'Monumento de la Mitad del Mundo en Ecuador',
      width: 960,
      height: 1280,
      credit: {
        author: 'Pedro M. Martínez Corada (Saldeplata)',
        authorUrl: 'https://commons.wikimedia.org/wiki/User:Saldeplata',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mitad-mundo.jpg',
        license: 'CC BY-SA 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
      },
    },
  ] },
  { pattern: /panecillo|virgen de quito/, candidates: [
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
  { pattern: /isabela|sierra negra/, candidates: [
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

function imagesForDay(day: Dia, usedImages: Set<string>): DayImage[] {
  const searchable = [
    ...day.es.bloques.flatMap((block) => [block.titulo, block.texto]),
    ...day.en.bloques.flatMap((block) => [block.titulo, block.texto]),
  ].join(' ').toLowerCase();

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

function DayText({ day, lang, ui }: { day: Dia; lang: PageLang; ui: UiStrings }) {
  const text = day[lang];
  const zone = zonaDelDia(day);
  const lodging = text.alojamiento && text.alojamiento !== '—' ? text.alojamiento : null;
  const meals = text.comidas && text.comidas !== '—' ? text.comidas : null;

  return (
    <article className="min-w-0 rounded-2xl border border-white/8 bg-[#0d0d12] p-5 shadow-[0_16px_50px_rgba(0,0,0,0.18)] sm:p-7">
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-white/8 pb-4">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9A84C]">
          {lang === 'zh' ? `第 ${day.day} 天` : `${ui.day} ${day.day}`}
        </span>
        <span className="text-[11px] tracking-wide text-[#6B6B6B]">{day.date}</span>
        <span className="ml-auto text-[10px] uppercase tracking-[0.16em] text-[#8A8A8A]">{ui.zonas[zone]}</span>
      </header>

      <div className="mt-6 space-y-7">
        {text.bloques.map((block, index) => (
          <section key={`${day.day}-${index}`} className="space-y-3">
            <h3 className="font-serif text-lg font-semibold leading-snug text-[#E8D9A6]">{block.titulo}</h3>
            <p className="hyphens-auto text-[15px] leading-7 text-[#CFCFCF] [text-align:justify]" lang={lang}>
              {block.texto}
            </p>
          </section>
        ))}
      </div>

      {(lodging || meals) && (
        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/8 pt-4 text-xs leading-relaxed">
          {lodging && <div className="flex gap-2"><dt className="text-[#C9A84C]">{ui.lodgingLabel}:</dt><dd className="text-[#A9A9A9]">{lodging}</dd></div>}
          {meals && <div className="flex gap-2"><dt className="text-[#C9A84C]">{ui.mealsLabel}:</dt><dd className="text-[#A9A9A9]">{meals}</dd></div>}
        </dl>
      )}
    </article>
  );
}

export function ItinerarioTimeline({ modalidad, lang, ui }: Props) {
  const usedImages = new Set<string>();

  return (
    <ol key={modalidad.id} className="relative space-y-10 py-4 md:space-y-16">
      <span aria-hidden="true" className="pointer-events-none absolute bottom-8 left-4 top-8 w-px bg-[#C9A84C]/30 md:left-1/2" />
      {modalidad.dias.map((day, index) => {
        const imageLeft = index % 2 === 0;
        const images = imagesForDay(day, usedImages);
        const imageSlot = imageLeft ? 'md:col-start-1' : 'md:col-start-3';
        const textSlot = imageLeft ? 'md:col-start-3' : 'md:col-start-1';

        return (
          <motion.li
            key={day.day}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.22, margin: '-8% 0px -8% 0px' }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="relative grid grid-cols-1 gap-5 pl-12 md:grid-cols-[minmax(0,1fr)_2rem_minmax(0,1fr)] md:items-center md:gap-0 md:pl-0"
          >
            <span aria-hidden="true" className="absolute left-0 top-6 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#0A0A0F] bg-[#C9A84C] text-xs font-black text-[#0A0A0F] md:left-1/2 md:-translate-x-1/2">
              {day.day}
            </span>
            <div className={`self-center overflow-hidden rounded-2xl border border-white/10 bg-[#111118] shadow-[0_18px_45px_rgba(0,0,0,0.25)] ${images.length > 1 ? 'grid grid-cols-1 gap-2 p-2' : ''} ${imageSlot}`}>
              {images.length > 0 ? (
                images.map((image) => (
                  <figure key={image.src} className="min-w-0">
                    <Image src={image.src} alt={image.alt} width={image.width ?? 1600} height={image.height ?? 900} sizes="(min-width: 768px) 42vw, 100vw" className="block h-auto w-full rounded-xl object-contain" />
                    {image.credit && (
                      <figcaption className="px-1 pb-1 pt-1 text-[10px] leading-4 text-[#8A8A8A]">
                        {ui.photoCredit}: <a href={image.credit.authorUrl} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] underline-offset-2 hover:underline">{image.credit.author}</a>{' · '}
                        <a href={image.credit.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] underline-offset-2 hover:underline">Wikimedia Commons</a>{' · '}
                        <a href={image.credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="text-[#C9A84C] underline-offset-2 hover:underline">{image.credit.license}</a>
                      </figcaption>
                    )}
                  </figure>
                ))
              ) : (
                <div className="flex min-h-40 flex-col items-center justify-center gap-3 px-6 py-10 text-center text-[#C9A84C]">
                  <Compass className="h-8 w-8" aria-hidden="true" />
                  <span className="text-[10px] uppercase tracking-[0.18em]">{ui.zonas[zonaDelDia(day)]}</span>
                </div>
              )}
            </div>
            <div className={`md:row-start-1 ${textSlot}`}>
              <DayText day={day} lang={lang} ui={ui} />
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
