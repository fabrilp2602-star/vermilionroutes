import narrationsI18n from './destinationNarrationsI18n.json';

export interface DestinationSlide {
  src: string;
  /** Optional Tailwind object-position class for precise subject framing. */
  pos?: string;
  /** Exact second in the narration audio when this slide starts. */
  start: number;
  /** Localized documentary subtitle line. */
  caption: string;
}

export interface DestinationNarration {
  audio: string;
  duration: number;
  slides: DestinationSlide[];
}

interface SlideImage {
  src: string;
  pos?: string;
}

/**
 * 18 unique, high-resolution (720p-1080p+) images across the 3 destination cards.
 * Zero duplicates between Ecuador Continental, Galápagos, and Combinadas.
 */
export const DESTINATION_SLIDE_IMAGES: Record<string, SlideImage[]> = {
  ecuador: [
    { src: '/images/tours/16-9/quito-iglesia-de-san-francisco-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/cotopaxi-volcano-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/laguna-quilotoa-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/pailon-del-diablo-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/amazon-river-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/cuenca-colonial-16-9.webp', pos: 'object-center' },
  ],
  galapagos: [
    { src: '/images/tours/9-16/galapagos-tortuga-gigante-el-chato-9-16.webp', pos: 'object-center' },
    { src: '/images/tours/9-16/galapagos-isabela-islote-turquesa-9-16.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/galapagos-lobo-marino-16-9.webp', pos: 'object-[65%_45%]' },
    { src: '/images/tours/9-16/galapagos-piquero-patas-azules-9-16.webp', pos: 'object-[50%_18%]' },
    { src: '/images/tours/16-9/galapagos-snorkeling-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/galapagos-las-grietas-16-9.webp', pos: 'object-center' },
  ],
  combined: [
    { src: '/images/tours/16-9/quito-colonial-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/chimborazo-volcano-16-9.2.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/otavalo-market-16-9.2.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/amazon-nutria-16-9.webp', pos: 'object-center' },
    { src: '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.webp', pos: 'object-[50%_20%]' },
    { src: '/images/tours/16-9/galapagos-tortuga-bay-16-9.1.webp', pos: 'object-center' },
  ],
};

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

export function getDestinationNarration(cardId: string, locale: string): DestinationNarration | null {
  const images = DESTINATION_SLIDE_IMAGES[cardId];
  if (!images) return null;
  const langKey = MANIFEST[locale] ? locale : 'en';
  const entry = MANIFEST[langKey]?.[cardId] ?? MANIFEST.es?.[cardId];
  if (!entry) return null;

  return {
    audio: entry.audio,
    duration: entry.duration,
    slides: images.map((img, i) => ({
      src: img.src,
      pos: img.pos,
      start: entry.slides[i]?.start ?? i * (entry.duration / images.length),
      caption: entry.slides[i]?.caption ?? '',
    })),
  };
}

export const AUDIO_BUTTON_LABELS: Record<string, { play: string; pause: string; ariaPlay: string; ariaPause: string }> = {
  es: { play: 'Escuchar destino', pause: 'Pausar', ariaPlay: 'Escuchar narración del destino', ariaPause: 'Pausar narración' },
  en: { play: 'Listen', pause: 'Pause', ariaPlay: 'Listen to destination guide', ariaPause: 'Pause narration' },
  fr: { play: 'Écouter', pause: 'Pause', ariaPlay: 'Écouter la présentation', ariaPause: 'Mettre en pause' },
  de: { play: 'Anhören', pause: 'Pause', ariaPlay: 'Reiseziel anhören', ariaPause: 'Wiedergabe pausieren' },
  it: { play: 'Ascolta', pause: 'Pausa', ariaPlay: 'Ascolta la destinazione', ariaPause: 'Metti in pausa' },
  pt: { play: 'Ouvir destino', pause: 'Pausar', ariaPlay: 'Ouvir narração do destino', ariaPause: 'Pausar narração' },
  ja: { play: '音声を聞く', pause: '一時停止', ariaPlay: '音声ガイドを再生', ariaPause: '一時停止する' },
  zh: { play: '收听介绍', pause: '暂停', ariaPlay: '收听目的地语音介绍', ariaPause: '暂停播放' },
};
