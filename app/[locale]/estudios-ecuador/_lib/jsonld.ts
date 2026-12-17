import { BASE_CANONICAL_URL } from '@/utils/seoHelper';
import type { Dia, Modalidad } from './types';
import type { PageLang, UiStrings } from './ui';

/** Precios vigentes 2026-2027: fecha limite de la oferta para buscadores. */
const PRECIO_VALIDO_HASTA = '2027-12-31';

const KEYWORDS: Record<PageLang, string[]> = {
  es: ['viaje de estudios Ecuador', 'viaje de estudios Galápagos', 'programa académico Ecuador', 'itinerario Ecuador 22 días', 'Quito Amazonía Galápagos'],
  en: ['Ecuador study trip', 'Galapagos study program', 'academic travel Ecuador', '22-day Ecuador itinerary', 'Quito Amazon Galapagos'],
  zh: ['厄瓜多尔游学', '加拉帕戈斯游学', '厄瓜多尔研学旅行', '22天厄瓜多尔行程', '基多亚马逊加拉帕戈斯'],
  fr: ['voyage scolaire Équateur', 'séjour éducatif Galápagos', 'programme académique Équateur', 'itinéraire Équateur 22 jours', 'Quito Amazonie Galápagos'],
  de: ['Studienreise Ecuador', 'Bildungsreise Galápagos', 'akademisches Programm Ecuador', 'Ecuador Rundreise 22 Tage', 'Quito Amazonas Galápagos'],
  it: ['viaggio studio Ecuador', 'viaggio educativo Galápagos', 'programma accademico Ecuador', 'itinerario Ecuador 22 giorni', 'Quito Amazzonia Galápagos'],
  pt: ['viagem de estudos Equador', 'viagem educativa Galápagos', 'programa acadêmico Equador', 'roteiro Equador 22 dias', 'Quito Amazônia Galápagos'],
  ja: ['エクアドル スタディツアー', 'ガラパゴス 学習旅行', 'エクアドル国際教育プログラム', 'エクアドル22日間の旅程', 'キト アマゾン ガラパゴス'],
};

function etiquetaDia(dia: Dia, lang: PageLang, ui: UiStrings): string {
  return lang === 'zh' ? `第 ${dia.day} 天` : `${ui.day} ${dia.day}`;
}

/**
 * Datos estructurados (schema.org) de las tres modalidades: viaje turistico con oferta,
 * precio por persona e itinerario dia a dia. Lo leen buscadores y asistentes de IA.
 */
export function construirJsonLd(modalidades: Modalidad[], lang: PageLang, ui: UiStrings, path: string) {
  const url = `${BASE_CANONICAL_URL}/${lang}${path}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url,
        name: ui.h1,
        description: ui.intro,
        keywords: KEYWORDS[lang],
        inLanguage: lang,
        isPartOf: { '@type': 'WebSite', name: 'Vermilion Routes', url: BASE_CANONICAL_URL },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumbs`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Vermilion Routes', item: `${BASE_CANONICAL_URL}/${lang}` },
          { '@type': 'ListItem', position: 2, name: ui.h1, item: url },
        ],
      },
      ...modalidades.map((m) => ({
      '@type': 'TouristTrip',
      '@id': `${url}#${m.id}`,
      name: `${ui.checkoutTitle} · ${m.nombre[lang]}`,
      description: m.resumen[lang],
      keywords: KEYWORDS[lang],
      url,
      inLanguage: lang,
      touristType: 'Students',
      provider: { '@type': 'TravelAgency', name: 'Vermilion Routes', url: BASE_CANONICAL_URL },
      offers: {
        '@type': 'Offer',
        price: m.precioUSD,
        priceCurrency: 'USD',
        priceSpecification: { '@type': 'UnitPriceSpecification', price: m.precioUSD, priceCurrency: 'USD', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: ui.perPerson } },
        availability: 'https://schema.org/InStock',
        priceValidUntil: PRECIO_VALIDO_HASTA,
        url,
      },
      itinerary: {
        '@type': 'ItemList',
        numberOfItems: m.dias.length,
        itemListElement: m.dias.map((d, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: `${etiquetaDia(d, lang, ui)} · ${d[lang].bloques.map((b) => b.titulo).join(' / ')}`,
          description: d[lang].bloques.map((b) => b.texto).join(' '),
        })),
      },
      })),
    ],
  };
}
