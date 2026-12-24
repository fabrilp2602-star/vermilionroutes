'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Volume2, Pause } from 'lucide-react';
import type { Modalidad } from '../_lib/types';
import type { PageLang } from '../_lib/ui';
import narrationsI18n from '@/data/estudiosNarrationsI18n.json';

type Manifest = Record<
  string,
  Record<
    string,
    {
      audio: string;
      duration: number;
      slides: { start: number; caption: string }[];
    }
  >
>;

const MANIFEST = narrationsI18n as Manifest;

const MODALIDAD_IMAGES: Record<Modalidad['archivo'], string[]> = {
  lujo: [
    '/images/tours/16-9/quito-iglesia-de-san-francisco-16-9.webp',
    '/images/tours/16-9/otavalo-market-16-9.2.webp',
    '/images/tours/16-9/amazon-river-16-9.webp',
    '/images/tours/16-9/galapagos-isabela-island-16-9.1.webp',
    '/images/tours/16-9/galapagos-tortuga-bay-16-9.1.webp',
  ],
  valor: [
    '/images/tours/16-9/quito-colonial-16-9.webp',
    '/images/tours/16-9/cotopaxi-volcano-16-9.webp',
    '/images/tours/16-9/amazon-nutria-16-9.webp',
    '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.webp',
    '/images/tours/16-9/galapagos-snorkeling-16-9.webp',
  ],
  economico: [
    '/images/tours/16-9/cuenca-colonial-16-9.webp',
    '/images/tours/16-9/laguna-quilotoa-16-9.webp',
    '/images/tours/16-9/pailon-del-diablo-16-9.webp',
    '/images/tours/16-9/galapagos-las-grietas-16-9.webp',
    '/images/tours/16-9/galapagos-lobo-marino-16-9.webp',
  ],
};

const LABELS: Record<string, { play: string; pause: string; hint: string }> = {
  es: { play: 'Escuchar resumen', pause: 'Pausar', hint: 'Audio guía · solo se descarga al pulsar reproducir' },
  en: { play: 'Listen to overview', pause: 'Pause', hint: 'Audio guide · loads only when you press play' },
  zh: { play: '收听行程介绍', pause: '暂停', hint: '语音导览 · 点击播放后按需加载' },
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
}

export function EstudiosAudioShowcase({ modalidad, lang }: Props) {
  const audioLang = MANIFEST[lang] ? lang : 'en';
  const entry = MANIFEST[audioLang]?.[modalidad.archivo] ?? MANIFEST.es?.[modalidad.archivo];
  const images = MODALIDAD_IMAGES[modalidad.archivo];
  const labels = LABELS[audioLang] || LABELS.en;

  const [isPlaying, setIsPlaying] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [currentSec, setCurrentSec] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const changeSlide = useCallback((next: number) => {
    setSlideIdx((curr) => {
      if (curr === next) return curr;
      setPrevIdx(curr);
      return next;
    });
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentSec(0);
    changeSlide(0);
  }, [changeSlide]);

  // Stop & reset when modality or language changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
    setIsPlaying(false);
    setCurrentSec(0);
    setSlideIdx(0);
    setPrevIdx(0);
  }, [modalidad.archivo, audioLang]);

  // Stop automatically when scrolling out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting && isPlaying) stop();
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isPlaying, stop]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  if (!entry) return null;

  const duration = entry.duration;
  const progressPct = Math.min(100, Math.round((currentSec / duration) * 100));
  const activeCaption = entry.slides[slideIdx]?.caption ?? '';

  const handleToggle = () => {
    if (isPlaying) {
      stop();
      return;
    }
    changeSlide(0);
    setCurrentSec(0);

    if (!audioRef.current) {
      const audio = new Audio(entry.audio);
      audio.preload = 'none';
      audio.addEventListener('timeupdate', () => {
        const ct = audio.currentTime;
        setCurrentSec(ct);
        let target = 0;
        for (let i = 0; i < entry.slides.length; i++) {
          if (ct >= entry.slides[i].start) target = i;
        }
        changeSlide(Math.min(target, images.length - 1));
      });
      audio.addEventListener('ended', () => stop());
      audioRef.current = audio;
    }

    audioRef.current.currentTime = 0;
    setIsPlaying(true);
    audioRef.current.play().catch(() => stop());
  };

  return (
    <div ref={containerRef} className="mb-8 space-y-3">
      {/* Clean 16:9 photo frame — ZERO text covering the photo */}
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950 shadow-xl">
        {images.map((src, i) => {
          const isCurrent = i === slideIdx;
          const isPrev = i === prevIdx;
          if (!isCurrent && !isPrev) return null;
          return (
            <div
              key={`${modalidad.archivo}-${i}-${src}`}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isCurrent ? 'opacity-100 z-[1]' : 'opacity-100 z-0'
              }`}
            >
              <Image
                src={src}
                alt={modalidad.nombre[lang]}
                fill
                quality={90}
                loading={i === 0 ? 'eager' : 'lazy'}
                sizes="(max-width: 768px) 100vw, 1080px"
                className={`object-cover transition-transform duration-[5000ms] ease-out ${
                  isCurrent ? 'scale-105' : 'scale-100'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* Controls & progress bar cleanly BELOW the image */}
      <div className="flex flex-col gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleToggle}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all active:scale-95 cursor-pointer ${
              isPlaying
                ? 'border-[#F5D78A] bg-[#C9A84C] text-[#0A0A0F]'
                : 'border-[#C9A84C]/50 bg-[#C9A84C]/15 text-[#F5D78A] hover:bg-[#C9A84C]/25'
            }`}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span>{isPlaying ? labels.pause : labels.play}</span>
          </button>
          <span className="text-xs font-mono text-[#D4D4D4] tabular-nums">
            {isPlaying ? `${fmtTime(currentSec)} / ${fmtTime(duration)}` : fmtTime(duration)}
          </span>
          <span className="hidden text-[11px] text-[#9A9A9A] md:inline">{labels.hint}</span>
        </div>

        {/* Dots showing slide position */}
        <div className="flex items-center gap-1.5">
          {images.map((_, i) => (
            <span
              key={`dot-${i}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === slideIdx ? 'w-5 bg-[#C9A84C]' : 'w-1.5 bg-white/25'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Progress bar */}
      {isPlaying && (
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
          <progress
            value={progressPct}
            max={100}
            aria-label="Progreso de narración"
            className="block h-full w-full appearance-none [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-[#C9A84C] [&::-moz-progress-bar]:bg-[#C9A84C]"
          />
        </div>
      )}

      {/* Clean documentary caption BELOW the photo (never covers image) */}
      {isPlaying && activeCaption && (
        <p className="rounded-xl border border-[#C9A84C]/30 bg-[#C9A84C]/10 px-4 py-2.5 text-center text-xs leading-relaxed text-[#F5EED6] sm:text-sm">
          {activeCaption}
        </p>
      )}
    </div>
  );
}
