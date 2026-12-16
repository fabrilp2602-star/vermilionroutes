import React from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MapPin, Mountain, Leaf, Info, ArrowRight, Sparkles, BookOpen, ImageIcon } from 'lucide-react';

import { DESTINATIONS, DESTINATION_UI, INSIDER_TIPS, Destination } from '@/data/destinationsData';
import { mockTours } from '@/data/mock';
import { TourCarousel } from '@/components/home/TourCarousel';
import WaterRippleImage from '@/components/ui/WaterRippleImage';
import { BLOG_POSTS } from '@/data/blogData';
import { getLocalizedText } from '@/utils/i18nHelper';
import {
  getSeoAlternates,
  buildOpenGraph,
  fitMetaDescription,
  BASE_CANONICAL_URL,
  SUPPORTED_SEO_LOCALES,
} from '@/utils/seoHelper';

export const dynamicParams = false;

export async function generateStaticParams() {
  return SUPPORTED_SEO_LOCALES.flatMap((locale) =>
    DESTINATIONS.map((d) => ({ locale, slug: d.slug }))
  );
}

function findDestination(slug: string): Destination | undefined {
  return DESTINATIONS.find((d) => d.slug === slug);
}

/**
 * Tours que visitan este lugar, ordenados por lo protagonista que es el destino
 * dentro del viaje. Un tour que lo lleva en el titulo pesa mas que uno que solo
 * lo menciona de paso en un dia del itinerario. Se muestran los seis mejores.
 */
function toursForDestination(dest: Destination) {
  const claves = dest.tourKeywords.map((k) => k.toLowerCase());

  const puntuados = mockTours
    .map((tour) => {
      const titulo = [
        getLocalizedText(tour.title, 'es'),
        getLocalizedText(tour.title, 'en'),
        tour.id,
      ]
        .join(' ')
        .toLowerCase();
      const destino = (typeof tour.destination === 'string' ? tour.destination : '').toLowerCase();
      const itinerario = (tour.itinerary || [])
        .flatMap((d) => [
          getLocalizedText(d.title, 'es'),
          getLocalizedText(d.title, 'en'),
          getLocalizedText(d.description, 'es'),
        ])
        .concat((tour.highlights || []).map((h) => getLocalizedText(h, 'es')))
        .join(' ')
        .toLowerCase();

      let score = 0;
      for (const k of claves) {
        if (titulo.includes(k)) score += 10;
        else if (destino.includes(k)) score += 4;
        else if (itinerario.includes(k)) score += 1;
      }
      return { tour, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (a.tour.durationDays ?? 0) - (b.tour.durationDays ?? 0));

  return puntuados.slice(0, 6).map((x) => x.tour);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const dest = findDestination(slug);
  if (!dest) return {};

  const name = getLocalizedText(dest.name, locale);
  const tagline = getLocalizedText(dest.tagline, locale);
  const intro = getLocalizedText(dest.intro, locale);
  const title = `${name} | Vermilion Routes`;
  // El tagline solo mide 14-60 caracteres: se completa con la primera frase de la
  // introduccion (sin mutar destinationsData) hasta quedar en 120-155 caracteres.
  const description = fitMetaDescription([tagline, intro]);

  return {
    title,
    description,
    alternates: getSeoAlternates(`/destinations/${slug}`, locale),
    openGraph: buildOpenGraph({
      locale,
      path: `/destinations/${slug}`,
      title,
      description,
      image: `${BASE_CANONICAL_URL}${dest.image}`,
      imageAlt: name,
      type: 'article',
    }),
  };
}

export default async function DestinationPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const dest = findDestination(slug);
  if (!dest) notFound();

  const t = (field: Record<string, string> | undefined) => getLocalizedText(field as any, locale);
  const ui = (key: keyof typeof DESTINATION_UI) => getLocalizedText(DESTINATION_UI[key] as any, locale);

  const name = t(dest.name as any);
  const tours = toursForDestination(dest);
  const insider = INSIDER_TIPS[dest.slug];
  const relatedPosts = BLOG_POSTS.filter((p) => (dest.relatedPosts || []).includes(p.slug));

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name,
    description: t(dest.intro as any),
    image: `${BASE_CANONICAL_URL}${dest.image}`,
    url: `${BASE_CANONICAL_URL}/${locale}/destinations/${dest.slug}`,
    address: { '@type': 'PostalAddress', addressCountry: 'EC' },
  };

  // `Place.hasPart` solo admite lugares (un TouristTrip no lo es), asi que los tours
  // van como ItemList independiente: valido en schema.org y en Rich Results.
  const toursJsonLd =
    tours.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          name,
          itemListElement: tours.slice(0, 6).map((tour, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: getLocalizedText(tour.title, locale),
            url: `${BASE_CANONICAL_URL}/${locale}/tours/${tour.id}`,
          })),
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {toursJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(toursJsonLd) }}
        />
      )}

      {/* PORTADA */}
      <section className="relative flex items-end min-h-[590px] h-[calc(80svh-40px)] md:h-[74vh] md:min-h-[570px] lg:min-h-[630px] w-full overflow-hidden">
        <Image
          src={dest.image}
          alt={name}
          fill
          priority
          fetchPriority="high"
          quality={100}
          sizes="100vw"
          className="object-cover hidden md:block"
        />
        <Image
          src={dest.mobileImage || dest.image}
          alt={name}
          fill
          priority
          fetchPriority="high"
          quality={100}
          sizes="100vw"
          className="object-cover md:hidden"
        />
        {dest.waterEffect && (
          <WaterRippleImage
            src={dest.image}
            mobileSrc={dest.mobileImage}
            className="absolute inset-0"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />

        <div className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-6 pt-28 sm:pt-36 pb-20 sm:pb-28">
          <Link
            href={`/${locale}/tours`}
            className="inline-flex items-center gap-2 rounded-full bg-black/45 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/95 hover:bg-black/65 transition-colors mb-5"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-300" />
            {ui('allDestinations')}
          </Link>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-[56px] font-bold text-white leading-[1.08] tracking-tight text-balance max-w-4xl mb-4 drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
            {name}
          </h1>
          <p className="text-[15px] sm:text-lg text-white/90 max-w-2xl leading-relaxed drop-shadow-[0_1px_10px_rgba(0,0,0,0.55)]">{t(dest.intro as any)}</p>
        </div>
        {/* Doble curva de transición estilo revista premium (blanca/slate detrás + crema/zinc-950 delante) */}
        <div className="absolute -bottom-1 left-0 right-0 z-10 pointer-events-none" aria-hidden="true">
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            className="w-full h-[72px] sm:h-[108px]"
          >
            {/* Onda trasera: blanca suave en modo claro, slate translúcido en modo oscuro */}
            <path
              d="M0,65 C280,15 540,95 860,42 C1120,0 1300,40 1440,22 L1440,120 L0,120 Z"
              className="fill-white/80 dark:fill-zinc-800/80"
            />
            {/* Onda delantera: crema editorial en modo claro, zinc-950 en modo oscuro */}
            <path
              d="M0,48 C240,104 500,102 740,62 C980,22 1220,16 1440,56 L1440,120 L0,120 Z"
              className="fill-[#FAF8F5] dark:fill-zinc-950"
            />
          </svg>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-14 space-y-14">{/* GALERIA DE FOTOS DEL LUGAR */}
        {dest.gallery && dest.gallery.length > 0 && (
          <section>
            <h2 className="flex items-center gap-2 font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-6">
              <ImageIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              {ui('galleryTitle')}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {dest.gallery.map((img, i) => (
                <div key={i} className="relative aspect-[4/3] rounded-2xl overflow-hidden group">
                  <Image
                    src={img}
                    alt={`${name} ${i + 1}`}
                    fill
                    quality={100}
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* QUE VAS A VER */}
        <section>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-6">
            {ui('highlights')}
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {dest.highlights.map((h, i) => (
              <div
                key={i}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5"
              >
                <Mountain className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-3" />
                <h3 className="font-semibold text-zinc-900 dark:text-white mb-2">
                  {t(h.title as any)}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {t(h.text as any)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FAUNA Y FLORA */}
        <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-zinc-900 dark:text-white mb-3">
            <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            {ui('wildlife')}
          </h2>
          <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed">{t(dest.wildlife as any)}</p>
        </section>

        {/* CONSEJO DE PRIMERA MANO */}
        {insider && (
          <section className="rounded-2xl border border-amber-300/70 dark:border-amber-700/50 bg-amber-50 dark:bg-amber-950/25 p-6">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-amber-900 dark:text-amber-200 mb-3">
              <Sparkles className="w-5 h-5" />
              {locale === 'es' ? 'Nuestra experiencia allí' : 'From our own visits'}
            </h2>
            <p className="text-amber-950/90 dark:text-amber-100/90 leading-relaxed">
              {getLocalizedText(insider, locale)}
            </p>
          </section>
        )}

        {/* LO QUE DEBES SABER */}
        <section className="rounded-2xl border-l-4 border-emerald-600 bg-emerald-50 dark:bg-emerald-950/25 p-6">
          <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-emerald-900 dark:text-emerald-200 mb-3">
            <Info className="w-5 h-5" />
            {ui('tip')}
          </h2>
          <p className="text-emerald-950/90 dark:text-emerald-100/90 leading-relaxed">
            {t(dest.tip as any)}
          </p>
        </section>

        {/* EXPEDICIONES QUE LLEVAN AQUI */}
        <section>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-6">
            {ui('toursTitle')}
          </h2>

          {tours.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 text-center">
              <p className="text-zinc-600 dark:text-zinc-400 mb-5">{ui('toursEmpty')}</p>
              <Link
                href={`/${locale}/contacto`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
              >
                {ui('planTrip')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="-mx-6">
              <TourCarousel tours={tours} showFilters={false} />
            </div>
          )}
        </section>
        {/* LECTURAS SOBRE ESTE DESTINO */}
        {relatedPosts.length > 0 && (
          <section>
            <h2 className="flex items-center gap-2 font-serif text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white mb-6">
              <BookOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              {locale === 'es' ? 'Lee más sobre este destino' : 'Read more about this destination'}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2">
              {relatedPosts.map((post) => (
                <Link
                  key={post.slug}
                  href={`/${locale}/blog/${post.slug}`}
                  className="group flex gap-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:shadow-lg transition-shadow"
                >
                  <div className="relative w-24 h-24 shrink-0 rounded-xl overflow-hidden">
                    <Image
                      src={post.imageUrl}
                      alt={getLocalizedText(post.title, locale)}
                      fill
                      quality={85}
                      sizes="96px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-zinc-900 dark:text-white leading-snug mb-1 line-clamp-2">
                      {getLocalizedText(post.title, locale)}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {getLocalizedText(post.excerpt, locale)}
                    </p>
                    <span className="mt-2 inline-block text-xs text-zinc-500">{post.readTime}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
