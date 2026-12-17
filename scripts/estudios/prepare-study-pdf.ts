import type { Tour } from '../../types';

type Locale = 'es' | 'en' | 'zh';

function localized(value: any, locale: Locale): string {
  if (typeof value === 'string') return value;
  return value?.[locale] ?? value?.es ?? '';
}

function clearHistoricDate(title: string): string {
  return title.replace(/^\s*\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s*[·•-]\s*/, '').replace(/\b2023\b/g, '').replace(/\s{2,}/g, ' ').trim();
}

function normalizePlace(value: string): string {
  return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function activityTitle(base: string, text: string, index: number, count: number): string {
  const parts = base.split(/\s*\/\s*/).map((part) => part.trim()).filter(Boolean);
  if (count > 1 && parts.length === count) return parts[index];
  const firstSentence = text.split(/[.!?。]/, 1)[0].trim();
  return firstSentence.length > 2 && firstSentence.length <= 48 ? firstSentence : base;
}

function splitPeriods(text: string, locale: Locale): { period: string; text: string }[] {
  const patterns: Record<Locale, { label: string; pattern: RegExp }[]> = {
    es: [
      { label: 'Mañana', pattern: /(?:^|\s)Mañana\s*[:·]\s*/i },
      { label: 'Tarde', pattern: /(?:^|\s)Tarde\s*[:·]\s*/i },
      { label: 'Noche', pattern: /(?:^|\s)Noche\s*[:·]\s*/i },
    ],
    en: [
      { label: 'Morning', pattern: /(?:^|\s)Morning\s*[:·]\s*/i },
      { label: 'Afternoon', pattern: /(?:^|\s)Afternoon\s*[:·]\s*/i },
      { label: 'Evening', pattern: /(?:^|\s)Evening\s*[:·]\s*/i },
    ],
    zh: [
      { label: '上午', pattern: /(?:^|\s)上午\s*[:：·]\s*/ },
      { label: '下午', pattern: /(?:^|\s)下午\s*[:：·]\s*/ },
      { label: '晚上', pattern: /(?:^|\s)晚上\s*[:：·]\s*/ },
    ],
  };
  const markers = patterns[locale].flatMap(({ label, pattern }) => {
    const match = pattern.exec(text);
    return match ? [{ label, start: match.index + match[0].length, end: match.index }] : [];
  }).sort((a, b) => a.end - b.end);
  if (markers.length === 0) return [{ period: '', text: text.trim() }];
  const leadingText = text.slice(0, markers[0].end).trim();
  const timedParts = markers.map((marker, index) => ({
    period: marker.label,
    text: text.slice(marker.start, markers[index + 1]?.end ?? text.length).trim(),
  })).filter((part) => part.text);
  return leadingText ? [{ period: '', text: leadingText }, ...timedParts] : timedParts;
}

const ACTIVITY_IMAGES: [RegExp, string][] = [
  [/punta moreno|moreno point/i, '/images/tours/16-9/galapagos-isabela-island-16-9.webp'],
  [/bahía elizabeth|bahia elizabeth|elizabeth bay/i, '/images/tours/16-9/galapagos-isabela-island-16-9.1.webp'],
  [/bahía urbina|bahia urbina|urbina bay/i, '/images/tours/16-9/galapagos-isabela-island-16-9.webp'],
  [/caleta tagus|tagus cove/i, '/images/tours/16-9/galapagos-tintoreras16-9.webp'],
  [/punta espinoza|espinoza point/i, '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.webp'],
  [/vicente roca/i, '/images/tours/16-9/galapagos-isabela-island-16-9.1.webp'],
  [/puerto egas|puerto.?egas/i, '/images/tours/16-9/galapagos-puerto-ayora-16-9.webp'],
  [/rábida|rabida/i, '/images/tours/16-9/galapagos-flamenco-isabela-16-9.webp'],
];

export function prepareStudyPdfTour(tour: Tour, locale: Locale, englishData?: any): Tour {
  const enDay = (day: number) => englishData?.dias?.find((item: any) => item.day === day)?.en;
  const itinerary = (tour.itinerary ?? []).flatMap((item: any) => {
    const translated = locale === 'en' ? enDay(item.day) : undefined;
    const title = clearHistoricDate(translated?.bloques?.[0]?.titulo ?? localized(item.title, locale));
    const description = translated
      ? translated.bloques.map((block: any) => block.texto).join('\n\n')
      : localized(item.description, locale);
    const sourceBlocks = translated?.bloques ?? [{ titulo: title, texto: description }];
    const activityGroups: { period: string; title: string; text: string }[] = [];
    for (const block of sourceBlocks) {
      const continuation = /^(?:Continuation|Continuación|继续)\s*[:：·]/i.test(block.titulo);
      const continuationPlace = block.titulo.replace(/^(?:Continuation|Continuación|继续)\s*[:：·]\s*/i, '').trim();
      const previousGroup = activityGroups[activityGroups.length - 1];
      const samePlace = continuation && previousGroup && normalizePlace(`${previousGroup.title} ${previousGroup.text}`).includes(normalizePlace(continuationPlace));
      if (samePlace) {
        previousGroup.text += ` ${block.texto}`;
        continue;
      }
      const titlePeriod = /^(Morning|Afternoon|Evening|Mañana|Tarde|Noche|上午|下午|晚上)\s*[:：·]\s*/i.exec(block.titulo);
      const blockTitle = clearHistoricDate(block.titulo
        .replace(/^(?:Continuation|Continuación|继续)\s*[:：·]\s*/i, '')
        .replace(/^(?:Morning|Afternoon|Evening|Mañana|Tarde|Noche|上午|下午|晚上)\s*[:：·]\s*/i, '')) || title;
      const parts = splitPeriods(block.texto, locale);
      if (parts.length > 1 || parts[0]?.period) {
        parts.forEach((part: { period: string; text: string }, index: number) => activityGroups.push({
          period: part.period || titlePeriod?.[1] || '',
          title: activityTitle(blockTitle, part.text, index, parts.length),
          text: part.text,
        }));
      } else {
        const text = parts[0]?.text ?? block.texto;
        activityGroups.push({ period: titlePeriod?.[1] ?? (continuation ? previousGroup?.period : '') ?? '', title: activityTitle(blockTitle, text, 0, 1), text });
      }
    }
    if (!activityGroups.length) activityGroups.push({ period: '', title, text: description });

    return activityGroups.map((group) => {
      const groupTitle = clearHistoricDate(group.title || title);
      const fullTitle = group.period ? `${group.period} · ${groupTitle}` : groupTitle;
      const imageMatch = ACTIVITY_IMAGES.find(([pattern]) => pattern.test(`${fullTitle} ${group.text}`));
      const cloned = {
        ...item,
        day: item.day,
        period: group.period,
        title: fullTitle,
        description: group.text,
        image: imageMatch?.[1] ?? item.image,
        images: undefined,
      };
      return cloned;
    });
  });

  const localizedTour = {
    ...tour,
    title: locale === 'en' ? `Ecuador study tour · ${englishData?.nombre ?? 'Study program'}` : clearHistoricDate(localized(tour.title, locale)),
    description: locale === 'en' ? englishData?.resumen ?? '' : localized(tour.description, locale).replace(/\b2023\b/g, ''),
    duration: locale === 'en' ? '22 days' : localized(tour.duration, locale),
    category: locale === 'en' ? `Study tour · ${englishData?.nombre ?? ''}` : localized(tour.category, locale),
    destination: locale === 'en' ? 'Ecuador and Galápagos' : localized(tour.destination, locale),
    itinerary,
    highlights: (tour.highlights ?? []).map((item: any) => localized(item, locale)),
    inclusions: locale === 'en' && englishData?.incluidos
      ? Object.values(englishData.incluidos).flat()
      : (tour.inclusions ?? []).map((item: any) => localized(item, locale)),
    exclusions: locale === 'en' && englishData?.excluidos
      ? Object.values(englishData.excluidos).flat()
      : (tour.exclusions ?? []).map((item: any) => localized(item, locale)),
  } as Tour;
  return localizedTour;
}
