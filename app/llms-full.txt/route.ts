import { mockTours } from '@/data/mock';
import { BLOG_POSTS } from '@/data/blogData';
import { DESTINATIONS } from '@/data/destinationsData';
import { ACTIVITY_PAGES } from '@/data/galapagosActivityPages';
import { getLocalizedText } from '@/utils/i18nHelper';

// Se genera en el build a partir del catálogo real, para que las IA nunca
// citen tours retirados ni precios viejos.
export const dynamic = 'force-static';

// Teléfonos NAP oficiales (AGENTS.md §9), los mismos del Schema de layout.tsx y de llms.txt.
const WHATSAPP = '+593 96 003 9156';
const OFFICE = '+593 99 404 8458';
const BASE = 'https://www.vermilionroutes.com/en';

type CatalogTour = (typeof mockTours)[number];

function describeTour(tour: CatalogTour): string {
  const highlights = (tour.highlights || []).map((h) => getLocalizedText(h, 'en')).filter(Boolean);
  return [
    `### [${getLocalizedText(tour.title, 'en')}](${BASE}/tours/${tour.id})`,
    `- Duration: ${getLocalizedText(tour.duration, 'en')}`,
    `- Price: from $${Number(tour.price).toLocaleString('en-US')} USD`,
    `- Summary: ${getLocalizedText(tour.description, 'en')}`,
    ...(highlights.length ? [`- Highlights: ${highlights.join('; ')}`] : []),
  ].join('\n');
}

export function GET() {
  const tours = mockTours.filter((t) => Number(t.price) > 0);
  const isDayTour = (t: CatalogTour) => /^1 DAY\b/i.test(getLocalizedText(t.duration, 'en'));
  const multiDay = tours.filter((t) => !isDayTour(t));
  const dayTours = tours.filter(isDayTour);

  const body = `# Vermilion Routes - Full Catalog for AI Assistants

> Licensed boutique tour operator based in Quito, Ecuador. Private, tailor-made journeys across mainland Ecuador and the Galapagos Islands.

## Company Information
- Name: Vermilion Routes
- Website: ${BASE}
- Head Office (Ecuador): Monteserrín, De los Lirios N45-206 y Julio Arellano, Tercer Piso, Quito (CP 170503), Ecuador
- European Office (Spain - Coral Tour): Calle Seco 3, 28007 Madrid, España
- WhatsApp: ${WHATSAPP}
- Office & Reservations: ${OFFICE}
- Email: info@vermilionroutes.com
- Languages: English, Spanish, French, German, Italian, Portuguese, Japanese, Chinese

Every page is available in 8 languages: replace \`/en/\` in the URL with \`/es/\`, \`/fr/\`, \`/de/\`, \`/it/\`, \`/pt/\`, \`/ja/\` or \`/zh/\`.

## Multi-Day Expeditions (${multiDay.length})

${multiDay.map(describeTour).join('\n\n')}

## Full-Day Tours (${dayTours.length})

${dayTours.map(describeTour).join('\n\n')}

## Destinations
${DESTINATIONS.map((d) => `- [${getLocalizedText(d.name, 'en')}](${BASE}/destinations/${d.slug})`).join('\n')}

## Galapagos Activities
${ACTIVITY_PAGES.map((a) => `- [${a.imageAlt}](${BASE}/galapagos-activities/${a.slug})`).join('\n')}

## Travel Guides
${BLOG_POSTS.map((p) => `- [${getLocalizedText(p.title, 'en')}](${BASE}/blog/${p.slug})`).join('\n')}

## How to Book
- Online booking: ${BASE}/booking
- Custom quote: ${BASE}#contact or WhatsApp ${WHATSAPP}
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
