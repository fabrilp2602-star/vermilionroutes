import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Building, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { buildOpenGraph, getSeoAlternates } from '@/utils/seoHelper';
import { getLegalCopy } from '@/lib/legal';
import { LegalArticle } from '@/components/legal/LegalArticle';
import { RelatedPagesNav } from '@/components/seo/RelatedPagesNav';

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const doc = getLegalCopy(locale).privacy;
  return {
    title: doc.metaTitle,
    description: doc.metaDescription,
    alternates: getSeoAlternates('/privacy-policy', locale),
    openGraph: buildOpenGraph({
      locale,
      path: '/privacy-policy',
      title: doc.metaTitle,
      description: doc.metaDescription,
    }),
  };
}

export default async function PrivacyPolicyPage({ params }: PageProps) {
  const { locale } = await params;
  const doc = getLegalCopy(locale).privacy;
  const t = await getTranslations({ locale, namespace: 'legalPage' });

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pt-28 pb-20 px-4 sm:px-6 lg:px-8 font-sans selection:bg-emerald-500 selection:text-white">
      <div className="max-w-4xl mx-auto space-y-10">
        <LegalArticle locale={locale} doc={doc} icon={<ShieldCheck className="w-4 h-4" />}>
          <div className="bg-zinc-900/80 border border-emerald-900/50 rounded-3xl p-6 sm:p-8 space-y-5 shadow-xl">
            <h2 className="text-xl font-bold font-serif text-emerald-400 flex items-center gap-2">
              <Building className="w-5 h-5" aria-hidden="true" />
              {t('controllerTitle')}
            </h2>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-sm text-zinc-300">
              <li>
                <strong className="text-white">{t('companyName')}:</strong> Agencia de Viajes Vermilion Cia. Ltda.
              </li>
              <li>
                <strong className="text-white">{t('taxId')}:</strong> 1711992808001
              </li>
              <li>
                <strong className="text-white">{t('ministry')}:</strong> 1793215456001
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-white">{t('headquarters')}:</strong> Monteserrín, De los Lirios N45-206 y
                  Julio Arellano, Tercer Piso, Quito (CP 170503)
                </span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-white">{t('branch')}:</strong> Calle Seco 3, 28007 Madrid, España
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  {t('email')}:{' '}
                  <a href="mailto:info@vermilionroutes.com" className="text-emerald-400 hover:underline">
                    info@vermilionroutes.com
                  </a>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  {t('phone')}:{' '}
                  <a href="tel:+593960039156" className="text-zinc-200 hover:text-white">
                    +593 96 003 9156
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </LegalArticle>

        <RelatedPagesNav locale={locale} group="legal" current="privacy-policy" tone="dark" />

        <p className="text-center pt-8 border-t border-zinc-800 text-xs text-zinc-400">
          {t('copyright', { year: new Date().getFullYear() })}
        </p>
      </div>
    </div>
  );
}
