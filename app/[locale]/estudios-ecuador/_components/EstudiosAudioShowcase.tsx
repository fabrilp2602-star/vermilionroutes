'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { createPortal } from 'react-dom';
import { CalendarCheck, Download, MessageCircle, Pause, Volume2, X } from 'lucide-react';
import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { STUDY_WHATSAPP_URL } from '../_lib/whatsapp';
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

const LABELS: Record<PageLang, { trigger: string; play: string; pause: string; progress: string }> = {
  es: { trigger: 'Escuchar audio', play: 'Reproducir', pause: 'Pausar', progress: 'Progreso del audio' },
  en: { trigger: 'Listen', play: 'Play', pause: 'Pause', progress: 'Audio progress' },
  fr: { trigger: 'Écouter l’audio', play: 'Lire', pause: 'Pause', progress: 'Progression de l’audio' },
  de: { trigger: 'Audio anhören', play: 'Abspielen', pause: 'Pause', progress: 'Audiofortschritt' },
  it: { trigger: 'Ascolta l’audio', play: 'Riproduci', pause: 'Pausa', progress: 'Avanzamento audio' },
  pt: { trigger: 'Ouvir áudio', play: 'Reproduzir', pause: 'Pausar', progress: 'Progresso do áudio' },
  ja: { trigger: '音声を聴く', play: '再生', pause: '一時停止', progress: '音声の進行状況' },
  zh: { trigger: '收听语音', play: '播放', pause: '暂停', progress: '语音进度' },
};

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
  ui: UiStrings;
  badgeClass: string;
}

/**
 * Botón compacto de audio dentro de la tarjeta de resumen.
 * Al pulsarlo abre un modal en este orden: título y cierre, foto limpia, texto narrado,
 * controles y botones de reserva, PDF y WhatsApp. Se cierra con Esc o clic fuera.
 */
export function EstudiosAudioShowcase({ modalidad, lang, ui, badgeClass }: Props) {
  const audioLang = MANIFEST[lang] ? lang : 'en';
  const entry = MANIFEST[audioLang]?.[modalidad.archivo] ?? MANIFEST.es?.[modalidad.archivo];
  const images = MODALIDAD_IMAGES[modalidad.archivo];
  const labels = LABELS[lang];

  const [open, setOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [prevIdx, setPrevIdx] = useState(0);
  const [currentSec, setCurrentSec] = useState(0);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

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
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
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

  const handleReserve = () => {
    stopAndClose();
    window.dispatchEvent(new CustomEvent('estudios:openReserva'));
  };

  return (
    <>
      {/* Sleek compact trigger button inside the summary card */}
      <button
        type="button"
        onClick={handleOpen}
        className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-bold transition-all duration-200 hover:brightness-110 md:px-3.5 md:py-1.5 md:text-xs active:scale-95 cursor-pointer ${badgeClass}`}
      >
        <Volume2 className="h-4 w-4 shrink-0" />
        <span>{labels.trigger}</span>
        <span className="font-mono text-xs opacity-80">{fmtTime(duration)}</span>
      </button>

      {open && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="estudios-audio-titulo"
          onClick={stopAndClose}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[94dvh] w-full max-w-md flex-col overflow-y-auto scrollbar-none rounded-3xl border border-[#C9A84C]/35 bg-[#131a20] shadow-2xl shadow-black/70 sm:max-w-[min(48rem,calc((94dvh-20.5rem)*16/9))]"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
              <p id="estudios-audio-titulo" className="font-serif text-xl font-bold leading-tight text-[#F5D78A] sm:text-2xl">
                {modalidad.nombre[lang]}
              </p>
              <button
                ref={closeRef}
                type="button"
                onClick={stopAndClose}
                aria-label={ui.reserveClose}
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:bg-white/20 active:scale-95"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-zinc-950 sm:aspect-video">
              {images.map((src, i) => {
                const isCurrent = i === slideIdx;
                if (!isCurrent && i !== prevIdx) return null;
                return (
                  <div key={src} className={`absolute inset-0 ${isCurrent ? 'z-[1]' : 'z-0'}`}>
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
            </div>

            <div className="space-y-4 px-5 py-4 sm:px-6">
              <p className="min-h-[7.5rem] font-serif text-[17px] font-medium leading-snug text-white sm:min-h-[3.25rem] sm:text-lg">
                {activeCaption}
              </p>

              <progress
                value={progressPct}
                max={100}
                aria-label={labels.progress}
                className="block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-white/15 [&::-webkit-progress-bar]:bg-white/15 [&::-webkit-progress-value]:bg-[#C9A84C] [&::-moz-progress-bar]:bg-[#C9A84C]"
              />

              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-sm font-bold text-white transition-all hover:bg-white/20 active:scale-95"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  <span>{isPlaying ? labels.pause : labels.play}</span>
                </button>
                <span className="font-mono text-sm text-zinc-200 tabular-nums">
                  {fmtTime(currentSec)} / {fmtTime(duration)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={handleReserve}
                  className="col-span-2 inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#F5D78A] via-[#C9A84C] to-[#B8860B] px-4 text-[15px] font-black text-[#0A0A0F] transition-all hover:brightness-110 active:scale-[0.98] sm:col-span-1"
                >
                  <CalendarCheck className="h-4 w-4 shrink-0" />
                  {ui.heroCta3}
                </button>
                <a
                  href={`/api/estudios-pdf/${modalidad.archivo}?lang=${lang}`}
                  download
                  className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl border border-[#F5D78A]/50 px-2 text-center text-sm font-bold leading-tight text-[#F5D78A] transition-all hover:bg-[#F5D78A]/10"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  {ui.downloadLabel}
                </a>
                <a
                  href={STUDY_WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={ui.heroCta2}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#25D366]/60 px-3 text-sm font-bold text-[#4ADE80] transition-all hover:bg-[#25D366]/10"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
