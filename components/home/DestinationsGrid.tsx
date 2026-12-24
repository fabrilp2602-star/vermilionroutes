'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Image from 'next/image';
import { Compass, Volume2, Pause } from 'lucide-react';
import { mockDestinations } from '@/data/mock';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { trackEngagement } from '@/lib/analytics/trackLead';
import { getLocalizedText } from '@/utils/i18nHelper';
import { isBotOrCrawler } from '@/utils/isBot';
import { prefersReducedMotion } from '@/utils/motion';
import { DESTINATION_STARTING_PRICES } from '@/data/startingPrices';
import {
  AUDIO_BUTTON_LABELS,
  getDestinationNarration,
} from '@/data/destinationNarrations';
import { FROM_LABELS, JOURNEYS_LABELS } from './destinationLabels';

const DESTINATION_PRICES = DESTINATION_STARTING_PRICES;
/** Referencia estable: si se recalculara en cada render, el carrusel volvería al inicio. */
const displayedDestinations = mockDestinations.slice(0, 3);

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `0:${String(s).padStart(2, '0')}`;
}

export function DestinationsGrid() {
  const destinations = mockDestinations;
  const t = useTranslations('destinations');
  const locale = useLocale();
  const router = useRouter();

  const fromText = FROM_LABELS[locale] || 'From';
  const journeysText = JOURNEYS_LABELS[locale] || 'Tours';
  const audioLabels = AUDIO_BUTTON_LABELS[locale] || AUDIO_BUTTON_LABELS.en;

  const [isAuditBot, setIsAuditBot] = useState(false);
  useEffect(() => {
    setIsAuditBot(isBotOrCrawler());
  }, []);

  // Track active and previous image index per card so crossfades NEVER flash black
  const [cardImageIndices, setCardImageIndices] = useState<Record<string, number>>({
    ecuador: 0,
    galapagos: 0,
    combined: 0,
  });
  const [prevImageIndices, setPrevImageIndices] = useState<Record<string, number>>({
    ecuador: 0,
    galapagos: 0,
    combined: 0,
  });

  // Live narration playback state (only one card plays at a time)
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState<Record<string, number>>({});
  const audioRefs = useRef<Record<string, HTMLAudioElement | null>>({});

  const sectionRef = useRef<HTMLElement>(null);
  const stepRef = useRef<number>(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const visibleMobileCardIdRef = useRef<string>('ecuador');
  const playingIdRef = useRef<string | null>(null);
  const isCenteringRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    playingIdRef.current = playingId;
  }, [playingId]);

  const setSlide = useCallback((cardId: string, nextIdx: number) => {
    setCardImageIndices((prev) => {
      const current = prev[cardId] ?? 0;
      if (current === nextIdx) return prev;
      setPrevImageIndices((p) => ({ ...p, [cardId]: current }));
      return { ...prev, [cardId]: nextIdx };
    });
  }, []);

  const stopAudio = useCallback((cardId: string | null) => {
    if (!cardId) return;
    const el = audioRefs.current[cardId];
    if (el) {
      el.pause();
      el.currentTime = 0;
    }
    setAudioProgress((prev) => ({ ...prev, [cardId]: 0 }));
    setPlayingId((curr) => (curr === cardId ? null : curr));
  }, []);

  /** En celular, lleva al centro la tarjeta cuyo audio se acaba de activar. */
  const centerCard = useCallback((card: Element | null) => {
    const rail = scrollContainerRef.current;
    if (!rail || !card || window.innerWidth >= 768) return;
    const railBox = rail.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    const delta = cardBox.left + cardBox.width / 2 - (railBox.left + railBox.width / 2);
    if (Math.abs(delta) < 8) return;
    isCenteringRef.current = true;
    rail.scrollBy({ left: delta, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const handleToggleAudio = useCallback(
    (e: React.MouseEvent, cardId: string) => {
      e.stopPropagation();
      const narration = getDestinationNarration(cardId, locale);
      if (!narration) return;

      if (playingId === cardId) {
        stopAudio(cardId);
        return;
      }

      // Stop any other playing card first
      if (playingId) {
        stopAudio(playingId);
      }

      // Always reset to slide #0 and second 0:00
      setSlide(cardId, 0);
      setAudioProgress((prev) => ({ ...prev, [cardId]: 0 }));

      let audio = audioRefs.current[cardId];
      if (!audio || audio.dataset.locale !== locale) {
        if (audio) {
          audio.pause();
          audio.src = '';
        }
        audio = new Audio(narration.audio);
        audio.dataset.locale = locale;
        audio.preload = 'none';
        audioRefs.current[cardId] = audio;

        audio.addEventListener('timeupdate', () => {
          const ct = audio!.currentTime;
          setAudioProgress((prev) => ({ ...prev, [cardId]: ct }));

          let target = 0;
          for (let i = 0; i < narration.slides.length; i++) {
            if (ct >= narration.slides[i].start) target = i;
          }
          setSlide(cardId, target);
        });

        audio.addEventListener('ended', () => {
          stopAudio(cardId);
        });
      }

      centerCard(e.currentTarget.closest('[data-dest-id]'));
      audio.currentTime = 0;
      setPlayingId(cardId);
      trackEngagement('destination_audio_play', 'home_destinations', cardId);
      audio.play().catch(() => {
        stopAudio(cardId);
      });
    },
    [centerCard, locale, playingId, setSlide, stopAudio]
  );

  // Stop & mute automatically when leaving the #destinations section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting && playingId) {
            stopAudio(playingId);
          }
        });
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [playingId, stopAudio]);

  // Cleanup audio on unmount
  useEffect(() => {
    const refs = audioRefs.current;
    return () => {
      Object.values(refs).forEach((audio) => {
        if (audio) {
          audio.pause();
          audio.src = '';
        }
      });
    };
  }, []);

  const getCopyWidth = useCallback(() => {
    const firstId = displayedDestinations[0]?.id.toLowerCase();
    if (!firstId) return 0;
    const clone = cardRefs.current[`${firstId}-loop-0`];
    const real = cardRefs.current[firstId];
    if (!clone || !real) return 0;
    return real.getBoundingClientRect().left - clone.getBoundingClientRect().left;
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || (typeof window !== 'undefined' && window.innerWidth >= 768)) return;

    const railBox = el.getBoundingClientRect();
    const railCenter = railBox.left + railBox.width / 2;
    let centeredId: string | undefined;
    let nearest = Infinity;
    for (const card of Object.values(cardRefs.current)) {
      if (!card) continue;
      const box = card.getBoundingClientRect();
      const distance = Math.abs(box.left + box.width / 2 - railCenter);
      if (distance < nearest) {
        nearest = distance;
        centeredId = card.dataset.destId;
      }
    }

    if (centeredId) {
      visibleMobileCardIdRef.current = centeredId;
      // El visitante deslizó a otra tarjeta: se calla la anterior y se muestra la nueva.
      const playing = playingIdRef.current;
      if (playing && playing !== centeredId && !isCenteringRef.current) stopAudio(playing);
    }

    // El salto del bucle infinito espera a que el dedo termine, para no cortar el gesto.
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      isCenteringRef.current = false;
      const copyWidth = getCopyWidth();
      if (copyWidth <= 0) return;
      if (el.scrollLeft < copyWidth * 0.5) el.scrollLeft += copyWidth;
      else if (el.scrollLeft > copyWidth * 1.5) el.scrollLeft -= copyWidth;
    }, 140);
  }, [getCopyWidth, stopAudio]);

  useEffect(() => () => {
    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || typeof window === 'undefined' || window.innerWidth >= 768) return;
    const raf = requestAnimationFrame(() => {
      const copyWidth = getCopyWidth();
      if (copyWidth > 0) el.scrollLeft = copyWidth;
    });
    return () => cancelAnimationFrame(raf);
  }, [getCopyWidth]);

  // Idle auto-rotation (skips whichever card is actively playing narration)
  useEffect(() => {
    if (!destinations || destinations.length === 0 || isBotOrCrawler() || prefersReducedMotion()) return;

    const interval = setInterval(() => {
      if (document.hidden) return;
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
      const cardOrder = ['ecuador', 'galapagos', 'combined'];
      const targetCardId = isMobile
        ? visibleMobileCardIdRef.current || 'ecuador'
        : cardOrder[stepRef.current++ % cardOrder.length];

      if (playingId === targetCardId) return;

      const narration = getDestinationNarration(targetCardId, locale);
      if (!narration) return;
      const nextIdx = ((cardImageIndices[targetCardId] ?? 0) + 1) % narration.slides.length;
      setSlide(targetCardId, nextIdx);
    }, 2800);

    return () => clearInterval(interval);
  }, [destinations, locale, playingId, cardImageIndices, setSlide]);

  const handleDestinationClick = (destId: string) => {
    trackEngagement('destination_category_click', 'home_destinations', destId);
    const sectionMap: Record<string, string> = {
      ecuador: 'continental',
      galapagos: 'galapagos',
      combined: 'combinados',
    };
    const targetSection = sectionMap[destId.toLowerCase()] || 'galapagos';
    router.push(`/${locale}/tours#${targetSection}`);
  };

  if (!destinations || destinations.length === 0) return null;

  const railItems = [0, 1, 2].flatMap((copyIdx) =>
    displayedDestinations.map((dest, destIndex) => ({ dest, destIndex, copyIdx }))
  );

  return (
    <section
      ref={sectionRef}
      id="destinations"
      className="py-8 sm:py-12 md:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden"
    >
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 sm:mb-8">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-500/30 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
            <Compass className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="tracking-wide uppercase text-[11px] font-bold">{t('badge')}</span>
          </div>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold text-zinc-900 dark:text-white tracking-tight">
            {t('title')}
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-xl">
            {t('subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-3.5 py-1.5 rounded-full border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs self-start sm:self-end">
          <span>
            {displayedDestinations.length} {locale === 'es' ? 'Destinos Exclusivos' : 'Signature Regions'}
          </span>
        </div>
      </div>

      {/* 3-Card Stage */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex md:grid md:grid-cols-3 gap-5 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-4 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
      >
        {railItems.map(({ dest, destIndex, copyIdx }) => {
          const narration = getDestinationNarration(dest.id, locale);
          const slides = narration?.slides ?? [];
          const activeIndex = cardImageIndices[dest.id] ?? 0;
          const prevIndex = prevImageIndices[dest.id] ?? activeIndex;
          const isRealCopy = copyIdx === 1;
          const uniqueId = isRealCopy ? dest.id.toLowerCase() : `${dest.id.toLowerCase()}-loop-${copyIdx}`;
          const isPlaying = playingId === dest.id;
          const currentSec = audioProgress[dest.id] ?? 0;
          const duration = narration?.duration ?? 40;
          const progressPct = Math.min(100, Math.round((currentSec / duration) * 100));

          return (
            <div
              key={`${dest.id}-${copyIdx}`}
              id={uniqueId}
              data-dest-id={dest.id}
              aria-hidden={isRealCopy ? undefined : true}
              ref={(el) => {
                if (el) cardRefs.current[uniqueId] = el;
              }}
              onClick={() => handleDestinationClick(dest.id)}
              className={`group relative h-[430px] sm:h-[450px] md:h-[480px] w-[290px] xs:w-[320px] md:w-auto shrink-0 snap-center rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl border transition-all duration-500 flex flex-col justify-between p-5 sm:p-6 cursor-pointer hover:-translate-y-1 bg-zinc-950 ${
                isPlaying
                  ? 'border-emerald-400 ring-2 ring-emerald-400/40'
                  : 'border-zinc-200/80 dark:border-zinc-800/80 hover:border-emerald-500/80'
              } ${isRealCopy ? '' : 'md:hidden'}`}
            >
              {/* Layered Images — keeps previous slide underneath to prevent any black flash */}
              {slides.map((slide, imgIdx) => {
                if (isAuditBot && imgIdx !== 0) return null;
                const isCurrent = imgIdx === activeIndex;
                const isPrev = imgIdx === prevIndex;
                if (!isCurrent && !isPrev) return null;

                return (
                  <div
                    key={`${dest.id}-img-${imgIdx}-${slide.src}`}
                    className={`absolute inset-0 transition-opacity duration-700 ease-in-out pointer-events-none ${
                      isCurrent ? 'opacity-100 z-[1]' : 'opacity-100 z-0'
                    }`}
                  >
                    <Image
                      src={slide.src}
                      alt={getLocalizedText(dest.name, locale)}
                      fill
                      quality={90}
                      loading={imgIdx === 0 ? 'eager' : 'lazy'}
                      sizes="(max-width: 640px) 340px, (max-width: 1024px) 380px, 440px"
                      className={`object-cover ${slide.pos || 'object-center'} transition-transform duration-[4500ms] ease-out ${
                        isCurrent ? 'scale-105' : 'scale-100'
                      }`}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                );
              })}

              {/* Bottom readability gradient */}
              <div className="absolute inset-x-0 bottom-0 h-[66%] bg-gradient-to-t from-black/95 via-black/60 to-transparent z-[2] pointer-events-none" />

              {/* Top Badge Row */}
              <div suppressHydrationWarning className="relative z-10 flex items-center justify-between w-full">
                <div suppressHydrationWarning className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider text-emerald-300 bg-emerald-950/80 backdrop-blur-md px-3 py-1 rounded-full border border-emerald-500/30 shadow-sm">
                    {dest.toursCount} {journeysText}
                  </span>
                  <span
                    suppressHydrationWarning
                    className="text-[10px] font-bold text-white bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15 shadow-sm"
                  >
                    {fromText} ${(DESTINATION_PRICES[dest.id] || 85).toLocaleString('en-US')}{' '}
                    <span className="text-[9px] font-normal text-zinc-300">USD</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="flex items-center gap-1 bg-black/45 backdrop-blur-md px-2 py-1 rounded-full border border-white/10">
                    {slides.map((_, dotIdx) => (
                      <span
                        key={`dot-${dotIdx}`}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${
                          dotIdx === activeIndex ? 'bg-emerald-400 scale-x-150' : 'bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="flex items-center justify-center w-7 h-7 rounded-full bg-black/50 backdrop-blur-md text-white text-xs font-mono font-bold border border-white/20">
                    0{destIndex + 1}
                  </span>
                </div>
              </div>

              {/* Bottom Content + Narration Control */}
              <div className="relative z-10 space-y-2 text-white">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-white group-hover:text-emerald-300 transition-colors leading-tight drop-shadow-md">
                  {getLocalizedText(dest.name, locale)}
                </h3>

                <p className="text-xs sm:text-sm font-medium text-emerald-300 line-clamp-1 drop-shadow">
                  {getLocalizedText(dest.subtitle, locale)}
                </p>

                <p className="text-xs text-zinc-200 line-clamp-3 leading-relaxed font-normal drop-shadow">
                  {getLocalizedText(dest.description, locale)}
                </p>

                {/* Audio Narration Trigger (zero initial download) */}
                {narration && (
                  <div className="pt-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleToggleAudio(e, dest.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-md border transition-all active:scale-95 cursor-pointer ${
                          isPlaying
                            ? 'bg-emerald-400 text-emerald-950 border-emerald-200 shadow-md'
                            : 'bg-emerald-950/85 text-emerald-200 border-emerald-400/50 hover:bg-emerald-800/90'
                        }`}
                        aria-label={isPlaying ? audioLabels.ariaPause : audioLabels.ariaPlay}
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{isPlaying ? audioLabels.pause : audioLabels.play}</span>
                      </button>
                      <span className="text-[11px] font-mono text-zinc-200 tabular-nums">
                        {isPlaying ? `${formatTime(currentSec)} / ${formatTime(duration)}` : formatTime(duration)}
                      </span>
                    </div>

                    {isPlaying && (
                      <div className="h-1 w-full rounded-full bg-white/20 overflow-hidden">
                        <progress
                          value={progressPct}
                          max={100}
                          aria-label="Progreso de narración"
                          className="w-full h-full block appearance-none [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:bg-emerald-400 [&::-moz-progress-bar]:bg-emerald-400"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Live documentary caption displayed cleanly BELOW the cards (never over photos) */}
      {playingId && (() => {
        const activeNarration = getDestinationNarration(playingId, locale);
        const caption = activeNarration?.slides[cardImageIndices[playingId] ?? 0]?.caption;
        if (!caption) return null;
        return (
          <div className="mt-4 flex items-center justify-center">
            <p className="max-w-3xl text-center text-xs sm:text-sm text-emerald-900 dark:text-emerald-100 bg-emerald-50/90 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 px-4 py-2 rounded-full shadow-sm">
              {caption}
            </p>
          </div>
        );
      })()}
    </section>
  );
}
