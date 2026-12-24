import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { FileCheck } from 'lucide-react';
import { buildOpenGraph, getSeoAlternates } from '@/utils/seoHelper';
import { getLegalCopy } from '@/lib/legal';
import { LegalArticle } from '@/components/legal/LegalArticle';
import { RelatedPagesNav } from '@/components/seo/RelatedPagesNav';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const doc = getLegalCopy(locale).terms;
  return {
    title: doc.metaTitle,
    description: doc.metaDescription,
    alternates: getSeoAlternates('/terms', locale),
    openGraph: buildOpenGraph({
      locale,
      path: '/terms',
      title: doc.metaTitle,
      description: doc.metaDescription,
    }),
  };
}

export default async function TermsPage({ params }: PageProps) {
  const { locale } = await params;
  const doc = getLegalCopy(locale).terms;
  const t = await getTranslations({ locale, namespace: 'legalPage' });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pt-28 pb-20 px-4 sm:px-6 lg:px-8 font-sans selection:bg-emerald-500 selection:text-white">
      <div className="max-w-4xl mx-auto space-y-10">
        <LegalArticle locale={locale} doc={doc} icon={<FileCheck className="w-4 h-4" />} />

        <RelatedPagesNav locale={locale} group="legal" current="terms" tone="dark" />

        <p className="text-center pt-8 border-t border-zinc-800 text-xs text-zinc-400">
          {t('copyright', { year: new Date().getFullYear() })}
        </p>
      </div>
    </div>
  );
}
