import type { Metadata } from 'next';
import { modalidadesEstudios } from './_lib/data';
import { getSeoAlternates, buildOpenGraph } from '@/utils/seoHelper';
import { pageLangFor, UI } from './_lib/ui';
import { EstudiosHero } from './_components/EstudiosHero';
import { EstudiosProgram } from './_components/EstudiosProgram';
import { construirJsonLd } from './_lib/jsonld';

const PATH = '/estudios-ecuador';
const STUDY_SOCIAL_IMAGE = 'https://www.vermilionroutes.com/images/og-vermilion.jpg';

const SEO: Record<string, { title: string; description: string }> = {
  es: {
    title: 'Viaje de estudios Ecuador y Galápagos | Vermilion Routes',
    description: 'Tres modalidades del viaje de estudios a Ecuador y Galápagos: itinerario de 22 días, incluidos y PDF descargable. Precios vigentes 2026–2027.',
  },
  zh: {
    title: '2026–2027 厄瓜多尔与加拉帕戈斯游学 | Vermilion Routes',
    description: '厄瓜多尔与加拉帕戈斯游学三种行程方案：22天每日行程、包含项目与可下载PDF。2026–2027年有效价格。',
  },
  en: {
    title: 'Ecuador & Galápagos Study Trip 22 Days | Vermilion',
    description: 'Three options for the study trip to Ecuador and the Galápagos: 22-day day-by-day itinerary, inclusions and downloadable PDF. Valid 2026–2027.',
  },
  fr: {
    title: 'Voyage d’études en Équateur & Galápagos | Vermilion',
    description: 'Trois formules de voyage d’études de 22 jours en Équateur et aux Galápagos : itinéraire complet, services inclus, tarifs et PDF téléchargeable.',
  },
  de: {
    title: 'Studienreise Ecuador und Galápagos | Vermilion Routes',
    description: 'Drei 22-tägige Studienreiseoptionen in Ecuador und auf den Galápagos-Inseln mit Tagesprogramm, Inklusivleistungen, Preisen und PDF-Download.',
  },
  it: {
    title: 'Viaggio di studio in Ecuador e Galápagos | Vermilion Routes',
    description: 'Tre opzioni di viaggio studio di 22 giorni in Ecuador e alle Galápagos con itinerario completo, servizi inclusi, prezzi e PDF scaricabile.',
  },
  pt: {
    title: 'Viagem de estudos ao Equador e Galápagos | Vermilion Routes',
    description: 'Três opções de viagem de estudos de 22 dias no Equador e nas Galápagos com roteiro completo, serviços incluídos, preços e PDF para download.',
  },
  ja: {
    title: 'エクアドルとガラパゴスへのスタディツアー | Vermilion Routes',
    description: 'エクアドルとガラパゴスを巡る22日間の3つの学習旅行プラン。日程、料金、PDFをご覧いただけます。',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const lang = pageLangFor(locale);
  const seo = SEO[locale] ?? SEO[lang];
  return {
    title: seo.title,
    description: seo.description,
    alternates: getSeoAlternates(PATH, locale),
    openGraph: buildOpenGraph({
      locale,
      path: PATH,
      title: seo.title,
      description: seo.description,
      image: STUDY_SOCIAL_IMAGE,
      imageAlt: 'Viaje de estudios a Ecuador y Galápagos: Quito, Amazonía y Galápagos',
    }),
    twitter: {
      card: 'summary_large_image',
      title: seo.title,
      description: seo.description,
      images: [STUDY_SOCIAL_IMAGE],
    },
    robots: { index: true, follow: true },
  };
}

export default async function EstudiosEcuadorPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const lang = pageLangFor(locale);
  const ui = UI[lang];
  const modalidades = modalidadesEstudios;
  const notice = { title: ui.noticeTitle, body: ui.noticeBody };
  // Escapa "<" para que el JSON no pueda cerrar la etiqueta <script>.
  const jsonLd = JSON.stringify(construirJsonLd(modalidades, lang, ui, PATH)).replace(/</g, '\\u003c');

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#D4D4D4]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <EstudiosHero ui={ui} />
      <main id="programa" className="mx-auto max-w-6xl space-y-24 px-6 py-20">
        <EstudiosProgram modalidades={modalidades} lang={lang} ui={ui} notice={notice} />
      </main>
    </div>
  );
}
