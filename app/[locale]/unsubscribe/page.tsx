import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { getLegalCopy } from '@/lib/legal';
import { isValidOptOutId } from '@/lib/emailOptOut';

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  const copy = getLegalCopy(locale).unsubscribe;
  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    // Página de gestión de un titular, no de búsqueda: no se indexa.
    robots: { index: false, follow: false },
  };
}

export default async function UnsubscribePage({ params, searchParams }: Props) {
  const { locale } = await params;
  const query = await searchParams;
  const copy = getLegalCopy(locale).unsubscribe;
  const t = await getTranslations({ locale, namespace: 'unsubscribe' });

  const status = typeof query.status === 'string' ? query.status : '';
  const key = typeof query.k === 'string' ? query.k.trim().toLowerCase() : '';

  let title = copy.titleInvalid;
  let body = copy.bodyInvalid;
  let showForm = false;

  if (status === 'ok') {
    title = copy.titleOk;
    body = copy.bodyOk;
  } else if (status === 'error') {
    title = t('errorTitle');
    body = t('errorBody');
  } else if (status !== 'invalid' && isValidOptOutId(key)) {
    // Sin baja automática al abrir el enlace: el titular confirma con un botón.
    title = t('confirmTitle');
    body = t('confirmBody');
    showForm = true;
  }

  return (
    <section className="mx-auto max-w-xl px-5 py-20 sm:py-28">
      <div className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-zinc-900">
        <h1 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">{t('h1')}</h1>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">{title}</h2>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{body}</p>
        {showForm && (
          <form method="post" action="/api/unsubscribe" className="pt-2">
            <input type="hidden" name="k" value={key} />
            <input type="hidden" name="locale" value={locale} />
            <button
              type="submit"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-zinc-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-zinc-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {t('confirmButton')}
            </button>
          </form>
        )}
        <a
          href={`/${locale}`}
          className="inline-block text-sm font-semibold text-emerald-700 underline underline-offset-2 dark:text-emerald-300"
        >
          {copy.home}
        </a>
      </div>
    </section>
  );
}
