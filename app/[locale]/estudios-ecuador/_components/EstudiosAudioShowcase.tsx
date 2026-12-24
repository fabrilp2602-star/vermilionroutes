'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Volume2, Pause, X } from 'lucide-react';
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

const LABELS: Record<string, { trigger: string; play: string; pause: string; close: string }> = {
  es: { trigger: 'Escuchar audio', play: 'Reproducir', pause: 'Pausar', close: 'Cerrar' },
  en: { trigger: 'Listen', play: 'Play', pause: 'Pause', close: 'Close' },
  zh: { trigger: '收听语音', play: '播放', pause: '暂停', close: '关闭' },
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
  badgeClass: string;
}

/**
 * Botón compacto de audio dentro de la tarjeta de resumen.
 * Al pulsarlo abre un modal elegante (backdrop-blur) con la tarjeta fotográfica 16:9,
 * narración sincronizada, subtítulos, barra de progreso y cierre con Esc / clic fuera.
 */
export function EstudiosAudioShowcase({ modalidad, lang, badgeClass }: Props) {
  const audioLang = MANIFEST[lang] ? lang : 'en';
  const entry = MANIFEST[audioLang]?.[modalidad.archivo] ?? MANIFEST.es?.[modalidad.archivo];
  const images = MODALIDAD_IMAGES[modalidad.archivo];
  const labels = LABELS[audioLang] || LABELS.en;

  const [open, setOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [currentSec, setCurrentSec] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  const changeSlide = useCallback((next: number) => {
    setSlideIdx((curr) => {
      if (curr === next) return curr;
      setPrevIdx(curr);
      return next;
    });
  }, []);

  const stopAndClose = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentSec(0);
    setSlideIdx(0);
    setPrevIdx(0);
    setOpen(false);
  }, []);

  // Reset audio if selected plan or language changes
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
    setOpen(false);
  }, [modalidad.archivo, audioLang]);

  // Escape key closes modal and silences audio
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stopAndClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, stopAndClose]);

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

  const startPlayback = () => {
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
      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentSec(0);
        changeSlide(0);
      });
      audioRef.current = audio;
    }
    audioRef.current.currentTime = 0;
    setIsPlaying(true);
    audioRef.current.play().catch(() => setIsPlaying(false));
  };

  const handleOpen = () => {
    setOpen(true);
    changeSlide(0);
    setCurrentSec(0);
    startPlayback();
  };

  const handleTogglePlay = () => {
    if (!audioRef.current) {
      startPlayback();
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      if (audioRef.current.ended) {
        audioRef.current.currentTime = 0;
        changeSlide(0);
      }
      setIsPlaying(true);
      audioRef.current.play().catch(() => setIsPlaying(false));
    }
  };

  return (
    <>
      {/* Sleek compact trigger button inside the summary card */}
      <button
        type="button"
        onClick={handleOpen}
        className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all duration-200 hover:brightness-110 active:scale-95 cursor-pointer ${badgeClass}`}
      >
        <Volume2 className="h-3.5 w-3.5 shrink-0" />
        <span>{labels.trigger}</span>
        <span className="font-mono text-[10px] opacity-80">{fmtTime(duration)}</span>
      </button>

      {/* Luxury dark popup modal with backdrop blur */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modalidad.nombre[lang]}
          onClick={stopAndClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-[#C9A84C]/35 bg-[#131a20] shadow-2xl shadow-black/70"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={stopAndClose}
              aria-label={labels.close}
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/60 text-white backdrop-blur-md transition-all hover:bg-black/85 active:scale-95 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* 16:9 Photo Stage inside popup with elegant bottom caption */}
            <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
              {images.map((src, i) => {
                const isCurrent = i === slideIdx;
                const isPrev = i === prevIdx;
                if (!isCurrent && !isPrev) return null;
                return (
                  <div
                    key={`${modalidad.archivo}-modal-${i}-${src}`}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                      isCurrent ? 'opacity-100 z-[1]' : 'opacity-100 z-0'
                    }`}
                  >
                    <Image
                      src={src}
                      alt={modalidad.nombre[lang]}
                      fill
                      quality={92}
                      sizes="(max-width: 768px) 100vw, 768px"
                      className={`object-cover transition-transform duration-[5000ms] ease-out ${
                        isCurrent ? 'scale-105' : 'scale-100'
                      }`}
                    />
                  </div>
                );
              })}

              {/* Gradient & readable caption inside popup */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-1/2 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 z-10 space-y-1.5 px-6 pb-5 text-white">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F5D78A]">
                  {modalidad.nombre[lang]}
                </p>
                <p className="font-serif text-base font-medium leading-snug text-white drop-shadow sm:text-lg">
                  {activeCaption}
                </p>
              </div>
            </div>

            {/* Popup bottom control bar */}
            <div className="space-y-3 bg-[#19222a] px-5 py-4 sm:px-6">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <progress
                  value={progressPct}
                  max={100}
                  aria-label="Progreso de audio"
                  className="block h-full w-full appearance-none [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-[#C9A84C] [&::-moz-progress-bar]:bg-[#C9A84C]"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="inline-flex items-center gap-2 rounded-full border border-[#F5D78A]/60 bg-[#C9A84C] px-4 py-2 text-xs font-bold text-[#0A0A0F] transition-all hover:brightness-110 active:scale-95 cursor-pointer"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                    <span>{isPlaying ? labels.pause : labels.play}</span>
                  </button>
                  <span className="font-mono text-xs text-zinc-200 tabular-nums">
                    {fmtTime(currentSec)} / {fmtTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {images.map((_, i) => (
                    <span
                      key={`mdot-${i}`}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === slideIdx ? 'w-5 bg-[#C9A84C]' : 'w-1.5 bg-white/25'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
