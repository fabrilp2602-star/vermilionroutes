import { modalidadesEstudios } from '../../app/[locale]/estudios-ecuador/_lib/data';
import { activitiesForDay } from '../../app/[locale]/estudios-ecuador/_lib/activities';
import { imagesForDay } from '../../app/[locale]/estudios-ecuador/_lib/activityImages';
import type { Tour } from '../../types';

type Locale = 'es' | 'en' | 'zh';

function localized(value: any, locale: Locale): string {
  if (typeof value === 'string') return value;
  return value?.[locale] ?? value?.es ?? '';
}

function clearHistoricDate(title: string): string {
  return title.replace(/^\s*\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\s*[·•-]\s*/, '').replace(/\b2023\b/g, '').replace(/\s{2,}/g, ' ').trim();
}

export function prepareStudyPdfTour(tour: Tour, locale: Locale, englishData?: any): Tour {
  const mode = modalidadesEstudios.find(m => tour.id.endsWith(m.archivo));
  if (!mode) throw new Error('Unknown study program');
  const used = new Set<string>();
  const itinerary = mode.dias.flatMap(source => {
    const item = tour.itinerary?.find(d => Number(d.day) === source.day);
    return activitiesForDay(source,locale).map(({day,period,last}) => {
      const info = day[locale];
      const block = info.bloques[0];
      const image = imagesForDay(day,locale,used)[0];
      const credit = image?.credit;
      return {
        day:day.day, period, title:block.titulo,
        description:block.texto,
        image:image?.src,
        activity:credit ? [credit.author,credit.sourceUrl,credit.license,credit.licenseUrl].join(' · ') : undefined,
        meals:last ? info.comidas ?? undefined : undefined,
        accommodation:last ? info.alojamiento ?? undefined : undefined,
        transportation:last && item?.transportation ? localized(item.transportation,locale) : undefined,
      };
    });
  });

  const localizedTour = {
    ...tour,
    title: locale === 'en' ? `Ecuador study tour · ${englishData?.nombre ?? 'Study program'}` : clearHistoricDate(localized(tour.title, locale)),
    description: locale === 'en' ? englishData?.resumen ?? '' : localized(tour.description, locale).replace(/2023年?/g, ''),
    duration: locale === 'en' ? '22 days' : localized(tour.duration, locale),
    category: locale === 'en' ? `Study tour · ${englishData?.nombre ?? ''}` : localized(tour.category, locale),
    destination: locale === 'en' ? 'Ecuador and Galápagos' : localized(tour.destination, locale),
    itinerary, gallery: [],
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
