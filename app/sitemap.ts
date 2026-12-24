import { MetadataRoute } from 'next';
import { mockTours } from '@/data/mock';
import { BLOG_POSTS } from '@/data/blogData';
import { DESTINATIONS } from '@/data/destinationsData';
import { ACTIVITY_PAGES } from '@/data/galapagosActivityPages';

const BASE_URL = 'https://www.vermilionroutes.com';
const LOCALES = ['en', 'es', 'fr', 'de', 'zh', 'it', 'pt', 'ja'];

const LAST_CATALOG_UPDATE = new Date('2026-09-11T00:00:00.000Z');
const LAST_LEGAL_UPDATE = new Date('2026-12-21T00:00:00.000Z');

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    '',
    '/about',
    '/destinations',
    '/galapagos',
    '/ambassadors',
    '/tours',
    '/estudios-ecuador',
    '/hoteles-y-cruceros',
    '/blog',
    '/booking',
    '/presentation',
    '/couples-anniversary-galapagos',
    '/family-friendly-ecuador',
    '/wildlife-photography-expeditions',
    '/galapagos-activities',
    '/cancellation',
    '/manifiesto',
    '/privacy-policy',
    '/terms',
    '/cookies',
  ];
  const sitemapEntries: MetadataRoute.Sitemap = [];

  const getLanguageAlternates = (pagePath: string) => {
    const languages: Record<string, string> = {};
    for (const l of LOCALES) {
      languages[l] = `${BASE_URL}/${l}${pagePath}`;
    }
    languages['x-default'] = `${BASE_URL}/en${pagePath}`;
    return { languages };
  };

  // 1. Static Pages for all locales
  for (const page of staticPages) {
    for (const locale of LOCALES) {
      const isHome = page === '';
      const isCatalogOrBlog = page === '/tours' || page === '/blog';
      const isLegal = page === '/privacy-policy' || page === '/terms' || page === '/cookies';

      sitemapEntries.push({
        url: `${BASE_URL}/${locale}${page}`,
        lastModified: isLegal ? LAST_LEGAL_UPDATE : LAST_CATALOG_UPDATE,
        changeFrequency: isHome ? 'daily' : isCatalogOrBlog ? 'daily' : isLegal ? 'monthly' : 'weekly',
        priority: isHome ? 1.0 : isCatalogOrBlog ? 0.9 : isLegal ? 0.5 : 0.8,
        alternates: getLanguageAlternates(page),
      });
    }
  }

  // 2. All Tour itineraries
  // Travel-trade pages are deliberately available only in their reviewed languages.
  sitemapEntries.push(
    {
      url: `${BASE_URL}/en/travel-trade`,
      lastModified: LAST_CATALOG_UPDATE,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: {
          en: `${BASE_URL}/en/travel-trade`,
          es: `${BASE_URL}/es/alianzas-comerciales`,
          'x-default': `${BASE_URL}/en/travel-trade`,
        },
      },
    },
    {
      url: `${BASE_URL}/es/alianzas-comerciales`,
      lastModified: LAST_CATALOG_UPDATE,
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: {
          en: `${BASE_URL}/en/travel-trade`,
          es: `${BASE_URL}/es/alianzas-comerciales`,
          'x-default': `${BASE_URL}/en/travel-trade`,
        },
      },
    },
  );

  // 3. All Tour itineraries
  for (const tour of mockTours) {
    const tourPath = `/tours/${tour.id}`;
    for (const locale of LOCALES) {
      sitemapEntries.push({
        url: `${BASE_URL}/${locale}${tourPath}`,
        lastModified: LAST_CATALOG_UPDATE,
        changeFrequency: 'weekly',
        priority: 0.9,
        alternates: getLanguageAlternates(tourPath),
      });
    }
  }

  // 4. Destination index and detail pages
  for (const destination of DESTINATIONS) {
    const destinationPath = `/destinations/${destination.slug}`;
    for (const locale of LOCALES) {
      sitemapEntries.push({
        url: `${BASE_URL}/${locale}${destinationPath}`,
        lastModified: LAST_CATALOG_UPDATE,
        changeFrequency: 'weekly',
        priority: 0.85,
        alternates: getLanguageAlternates(destinationPath),
      });
    }
  }

  // 5. Curated Galapagos activity landing pages
  for (const activity of ACTIVITY_PAGES) {
    const activityPath = `/galapagos-activities/${activity.slug}`;
    for (const locale of LOCALES) {
      sitemapEntries.push({
        url: `${BASE_URL}/${locale}${activityPath}`,
        changeFrequency: 'monthly',
        priority: 0.85,
        alternates: getLanguageAlternates(activityPath),
      });
    }
  }

  // 6. All Blog Articles
  for (const post of BLOG_POSTS) {
    const blogPath = `/blog/${post.slug}`;
    for (const locale of LOCALES) {
      sitemapEntries.push({
        url: `${BASE_URL}/${locale}${blogPath}`,
        lastModified: new Date(post.publishedAt),
        changeFrequency: 'monthly',
        priority: 0.8,
        alternates: getLanguageAlternates(blogPath),
      });
    }
  }

  return sitemapEntries;
}
