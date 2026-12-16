'use client';

import React from 'react';
import Image from 'next/image';
import { Compass } from 'lucide-react';
import { TourItineraryChips, type ItineraryChip } from './TourItineraryChips';

export interface TourItineraryDayProps {
  dayNumber: number;
  dayLabel: string;
  title: string;
  description: string;
  highlightsLabel: string;
  highlights: string[];
  chips: ItineraryChip[];
  images: string[];
  /** Lado de la foto en escritorio; el texto va al lado opuesto. */
  imageSide: 'left' | 'right';
  /** true cuando la línea de tiempo ya llegó a este nodo (lo decide el padre por scroll). */
  revealed: boolean;
}

export function TourItineraryDay({
  dayNumber,
  dayLabel,
  title,
  description,
  highlightsLabel,
  highlights,
  chips,
  images,
  imageSide,
  revealed,
}: TourItineraryDayProps) {
  const isLeft = imageSide === 'left';
  const textColumn = isLeft ? 'md:col-start-2' : 'md:col-start-1';
  const imageColumn = isLeft ? 'md:col-start-1' : 'md:col-start-2';
  const hiddenShift = isLeft ? 'md:-translate-x-10' : 'md:translate-x-10';
  const mobileDescription = description.trim();

  return (
    <li
      className={`relative pl-12 pb-14 last:pb-0 md:pb-0 md:mb-14 md:last:mb-0 transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none md:grid md:grid-cols-2 md:gap-x-0 md:pl-0 ${
        revealed
          ? 'opacity-100 translate-y-0 md:translate-x-0'
          : `pointer-events-none opacity-0 translate-y-6 ${hiddenShift}`
      }`}
    >
      {/* Nodo del día: va después de la línea en el DOM, así queda por encima sin z-index */}
      <span className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white text-xs font-bold shadow-sm md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2">
        {dayNumber}
      </span>

      {/* Escritorio conserva la composición alternada: texto e imagen en columnas opuestas. */}
      <div className={`hidden min-w-0 space-y-2.5 md:row-start-1 md:block md:px-12 ${textColumn}`}>
        <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">{dayLabel}</p>
        <h3 className="font-serif text-lg font-bold leading-snug text-zinc-900 dark:text-white sm:text-xl">{title}</h3>
        {description && <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{description}</p>}
        {highlights.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{highlightsLabel}</p>
            <ul className="grid grid-cols-1 gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:grid-cols-2">
              {highlights.map((hl, i) => <li key={i} className="flex items-start gap-1.5"><span aria-hidden="true" className="font-bold text-emerald-600">✓</span><span>{hl}</span></li>)}
            </ul>
          </div>
        )}
        <TourItineraryChips items={chips} />
      </div>

      <div className={`relative hidden w-[17.5rem] max-w-full self-start overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 md:row-start-1 md:mx-auto md:mt-0 md:block md:self-center ${imageColumn}`}>
        {images[0] ? <ItineraryImage src={images[0]} alt={title} /> : <ImagePlaceholder title={title} />}
      </div>

      {/* Móvil: título → imagen → texto → chips. Las fotos adicionales aparecen antes de su bloque de texto. */}
      <div className="min-w-0 space-y-4 md:hidden">
        <header className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">{dayLabel}</p>
          <h3 className="font-serif text-xl font-bold leading-snug text-zinc-900 dark:text-white">{title}</h3>
        </header>

        {images.map((src, index) => (
          <div key={`${src}-${index}`} className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900">
            <ItineraryImage src={src} alt={`${title} — ${index + 1}`} />
            {index === 0 && mobileDescription && <p className="p-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{mobileDescription}</p>}
          </div>
        ))}
        {images.length === 0 && <ImagePlaceholder title={title} />}
        {images.length === 0 && mobileDescription && <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">{mobileDescription}</p>}
        {highlights.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{highlightsLabel}</p>
            <ul className="grid grid-cols-1 gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300 sm:grid-cols-2">
              {highlights.map((hl, i) => <li key={i} className="flex items-start gap-1.5"><span aria-hidden="true" className="font-bold text-emerald-600">✓</span><span>{hl}</span></li>)}
            </ul>
          </div>
        )}
        <TourItineraryChips items={chips} />
      </div>
    </li>
  );
}

function ItineraryImage({ src, alt }: { src: string; alt: string }) {
  const portrait = src.includes('/9-16/') || src.includes('-9-16');
  return <Image src={src} alt={alt} width={portrait ? 900 : 1600} height={portrait ? 1600 : 900} sizes="(min-width: 768px) 280px, 100vw" className="block h-auto w-full object-contain" />;
}

function ImagePlaceholder({ title }: { title: string }) {
  return <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-100 px-5 py-8 text-center text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-emerald-400"><Compass className="h-8 w-8" aria-hidden="true" /><span className="text-[10px] font-bold uppercase tracking-wider">{title}</span></div>;
}
