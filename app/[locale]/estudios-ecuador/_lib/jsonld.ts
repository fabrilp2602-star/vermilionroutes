import { BASE_CANONICAL_URL } from '@/utils/seoHelper';
import type { Dia, Modalidad } from './types';
import type { PageLang, UiStrings } from './ui';

/** Precios vigentes 2026-2027: fecha limite de la oferta para buscadores. */
const PRECIO_VALIDO_HASTA = '2027-12-31';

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
