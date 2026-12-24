import type { Metadata } from 'next';
import { Inter, Playfair_Display, Oswald } from 'next/font/google';
import { ReactNode, Suspense } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { LuxuryThemeProvider } from '@/components/providers/LuxuryThemeProvider';
import '../globals.css';
import Script from 'next/script';
import { ConditionalNavbar } from '@/components/layout/ConditionalNavbar';
import { ConditionalFooter } from '@/components/layout/ConditionalFooter';
import { AffiliateTracker } from '@/components/affiliates/AffiliateTracker';
import { FloatingWidgets } from '@/components/ui/FloatingWidgets';
import { ConsentManager } from '@/components/privacy/ConsentManager';
import { WhatsAppClickTracker } from '@/components/analytics/WhatsAppClickTracker';
import { DeviceVisitTracker } from '@/components/analytics/DeviceVisitTracker';

import { allSocialUrls } from '@/data/socialLinks';
import { PlanTripModal } from '@/components/lead/PlanTripModal';
import { MobileTabBar } from '@/components/layout/MobileTabBar';
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
});

const oswald = Oswald({
  subsets: ['latin'],
  variable: '--font-oswald',
  display: 'swap',
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });
  const isEs = locale === 'es';
  const defaultTitle = isEs
    ? 'Vermilion Routes | Expediciones a Medida en Ecuador'
    : 'Vermilion Routes | Bespoke Nature Expeditions 24/7';
  const defaultDescription = isEs
    ? 'Operador boutique para expediciones a medida en Galápagos, la Amazonía y los Andes ecuatorianos. Confort, naturaleza y expertos locales 24/7.'
    : 'Boutique tour operator for bespoke expeditions to Galapagos, the Amazon and the Ecuadorian Andes. Nature, comfort, and local experts 24/7.';

  const googleVerifications = [
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION_SECONDARY,
  ].filter(Boolean) as string[];

  return {
    title: t('title') || defaultTitle,
    description: t('description') || defaultDescription,
    authors: [{ name: 'Vermilion Routes' }],
    creator: 'Vermilion Routes',
    publisher: 'Vermilion Routes',
    metadataBase: new URL('https://www.vermilionroutes.com'),
    openGraph: {
      title: t('title') || defaultTitle,
      description: t('description') || defaultDescription,
      url: `https://www.vermilionroutes.com/${locale}`,
      siteName: 'Vermilion Routes',
      images: [
        {
          url: 'https://www.vermilionroutes.com/og-image.jpg',
          secureUrl: 'https://www.vermilionroutes.com/og-image.jpg',
          width: 1200,
          height: 630,
          type: 'image/jpeg',
          alt: 'Giant Tortoises Galapagos Island – Vermilion Routes Bespoke Nature Travel',
        },
      ],
      locale: {
        es: 'es_LA',
        en: 'en_US',
        fr: 'fr_FR',
        de: 'de_DE',
        it: 'it_IT',
        pt: 'pt_BR',
        ja: 'ja_JP',
        zh: 'zh_CN',
      }[locale] || 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      site: '@vermilionroutes',
      creator: '@vermilionroutes',
      title: t('title') || defaultTitle,
      description: t('description') || defaultDescription,
      images: ['https://www.vermilionroutes.com/images/og-vermilion.jpg'],
    },
    ...(googleVerifications.length > 0
      ? {
          verification: {
            google: googleVerifications.length > 1
              ? googleVerifications
              : googleVerifications[0],
          },
        }
      : {}),
    other: {
      ...(process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION
        ? { 'facebook-domain-verification': process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_FACEBOOK_APP_ID
        ? { 'fb:app_id': process.env.NEXT_PUBLIC_FACEBOOK_APP_ID }
        : {}),
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default async function RootLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages();
  const tA11y = await getTranslations({ locale, namespace: 'a11y' });

  // Google Analytics 4 activo oficial: G-TTL8J3N88S (nuevo limpio) y G-0YLF960DJG
  const gaIds = Array.from(new Set([process.env.NEXT_PUBLIC_GA_ID, 'G-TTL8J3N88S', 'G-0YLF960DJG'].filter(Boolean))) as string[];
  // Contenedor GTM activo oficial: GTM-WCCPTDVG (GTM-TDQXQ738 eliminado)
  const gtmContainerIds = ['GTM-WCCPTDVG'];

  const jsonLdData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['TravelAgency', 'Organization'],
        '@id': 'https://www.vermilionroutes.com/#organization',
        name: 'Vermilion Routes - Agencia de Viajes Vermilion',
        alternateName: 'Vermilion Routes Bespoke Nature Travel',
        legalName: 'Agencia de Viajes Vermilion Cia. Ltda.',
        taxID: '1711992808001',
        identifier: [
          {
            '@type': 'PropertyValue',
            name: 'RUC Ecuador',
            value: '1711992808001',
          },
          {
            '@type': 'PropertyValue',
            name: 'Ministerio de Turismo Ecuador',
            value: '1793215456001',
          },
        ],
        description:
          'Premier boutique tour operator specializing in bespoke nature and comfort itineraries, Galapagos island cruises, Amazon lodges, and Andean expeditions in Ecuador.',
        url: 'https://www.vermilionroutes.com',
        logo: 'https://www.vermilionroutes.com/logo.png',
        image: 'https://www.vermilionroutes.com/images/og-vermilion.jpg',
        telephone: '+593960039156',
        email: 'info@vermilionroutes.com',
        priceRange: '$$$$',
        openingHours: 'Mo,Tu,We,Th,Fr 09:00-18:00',
        foundingLocation: {
          '@type': 'Place',
          name: 'Quito, Ecuador',
        },
        knowsAbout: [
          'Galapagos private tours',
          'Ecuador bespoke travel',
          'Amazon rainforest lodges',
          'Andes expedition design',
          'Nature travel in Ecuador',
        ],
        address: [
          {
            '@type': 'PostalAddress',
            name: 'Sede Ecuador (HQ)',
            streetAddress: 'Monteserrín, De los Lirios N45-206 y Julio Arellano, Tercer Piso',
            addressLocality: 'Quito',
            addressRegion: 'Pichincha',
            postalCode: '170503',
            addressCountry: 'EC',
          },
          {
            '@type': 'PostalAddress',
            name: 'Sede España (Coral Tour)',
            streetAddress: 'Calle Seco 3',
            addressLocality: 'Madrid',
            addressRegion: 'Madrid',
            postalCode: '28007',
            addressCountry: 'ES',
          },
        ],
        geo: {
          '@type': 'GeoCoordinates',
          latitude: '-0.3015',
          longitude: '-78.4172',
        },
        areaServed: [
          'Galapagos Islands',
          'Ecuador',
          'Mainland Ecuador',
          'Amazon Rainforest',
          'Andes Mountains',
        ],
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: '+593960039156',
            contactType: 'customer service',
            availableLanguage: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese'],
            areaServed: ['EC', 'US', 'CA', 'GB', 'EU'],
          },
          {
            '@type': 'ContactPoint',
            telephone: '+593994048458',
            contactType: 'reservations',
            availableLanguage: ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese'],
            areaServed: ['EC', 'US', 'CA', 'GB', 'EU'],
          },
        ],
        sameAs: [
          'https://www.tripadvisor.com/Attraction_Review-g294308-d26260308-Reviews-Vermilion_Routes-Quito_Pichincha_Province.html',
          ...allSocialUrls(['instagram', 'tiktok', 'facebook', 'youtube']),
        ],
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.vermilionroutes.com/#website',
        url: 'https://www.vermilionroutes.com',
        name: 'Vermilion Routes',
        publisher: {
          '@id': 'https://www.vermilionroutes.com/#organization',
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: `https://www.vermilionroutes.com/${locale}/tours?search={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <html lang={locale} className={`${inter.variable} ${playfair.variable} ${oswald.variable} scroll-smooth`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* DataLayer & Google Consent Initialization (Immediately in Head for Tag Assistant & Google Ads) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                analytics_storage: 'denied',
                functionality_storage: 'granted',
                security_storage: 'granted'
              });
              gtag('js', new Date());
              ${gaIds.map((id) => `gtag('config', '${id}', { anonymize_ip: true });`).join('\n              ')}
              gtag('config', 'AW-18067067368');
            `,
          }}
        />

        {/* Google Tag Manager (Head script - required by Tag Assistant to connect) */}
        {gtmContainerIds.map((gtmId) => (
          <script
            key={gtmId}
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${gtmId}');`,
            }}
          />
        ))}
        {/* LCP image preload — browser downloads before React hydrates */}
        <link
          rel="preload"
          as="image"
          href="/splash-4-worlds-mobile.webp"
          media="(max-width: 767px)"
          type="image/webp"
        />
        <link
          rel="preload"
          as="image"
          href="/splash-4-worlds-original.webp"
          media="(min-width: 768px)"
          type="image/webp"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.google-analytics.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://firebasestorage.googleapis.com" />
        <link rel="dns-prefetch" href="https://tagassistant.google.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        <meta property="og:image" content="https://www.vermilionroutes.com/og-image.jpg" />
        <meta property="og:image:secure_url" content="https://www.vermilionroutes.com/og-image.jpg" />
        <meta property="og:image:type" content="image/jpeg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:image" content="https://www.vermilionroutes.com/og-image.jpg" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
        />
      </head>
      <body className="paper-bg text-zinc-900 dark:text-zinc-50 font-sans antialiased selection:bg-emerald-600 selection:text-white flex flex-col min-h-screen" suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-zinc-900 focus:shadow-lg"
        >
          {tA11y('skipToContent')}
        </a>
        {/* Google Tag Manager (noscript) */}
        {gtmContainerIds.map((gtmId) => (
          <noscript key={gtmId}>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        ))}

        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          {gaIds.map((id) => (
            <Script
              key={id}
              src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
              strategy="afterInteractive"
            />
          ))}
          {/* Ahrefs Web Analytics se carga solo tras aceptar cookies de analítica (ConsentManager). */}

          <LuxuryThemeProvider>
            <CurrencyProvider>
              <NextIntlClientProvider messages={messages} locale={locale}>
                <ConditionalNavbar />
                <main id="main-content" className="flex-grow">
                  {children}
                </main>
                <ConditionalFooter />
                <MobileTabBar />
                <PlanTripModal />
                <FloatingWidgets />
                <WhatsAppClickTracker />
                <DeviceVisitTracker />
                <Suspense fallback={null}>
                  <AffiliateTracker />
                </Suspense>
                <ConsentManager
                  locale={locale}
                  gaId={gaIds}
                  metaPixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID}
                  clarityProjectId={process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID}
                  ahrefsKey={process.env.NEXT_PUBLIC_AHREFS_KEY}
                />
              </NextIntlClientProvider>
            </CurrencyProvider>
          </LuxuryThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
