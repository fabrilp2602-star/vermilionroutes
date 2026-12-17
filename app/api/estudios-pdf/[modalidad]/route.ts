import { NextRequest } from 'next/server';
import { buildPDFForTour } from '@/scripts/generate-all-pdfs';
import { prepareStudyPdfTour } from '@/scripts/estudios/prepare-study-pdf';
import { TOUR_ESTUDIOS_ECONOMICO } from '@/data/estudios/ecuador-2023-economico';
import { TOUR_ESTUDIOS_LUJO } from '@/data/estudios/ecuador-2023-lujo';
import { TOUR_ESTUDIOS_VALOR } from '@/data/estudios/ecuador-2023-valor';
import enEconomico from '@/data/estudios/ecuador-2023/en-economico.json';
import enLujo from '@/data/estudios/ecuador-2023/en-lujo.json';
import enValor from '@/data/estudios/ecuador-2023/en-valor.json';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const options = {
  economico: { tour: TOUR_ESTUDIOS_ECONOMICO, en: enEconomico },
  lujo: { tour: TOUR_ESTUDIOS_LUJO, en: enLujo },
  valor: { tour: TOUR_ESTUDIOS_VALOR, en: enValor },
} as const;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ modalidad: string }> },
) {
  const { modalidad } = await params;
  if (!Object.prototype.hasOwnProperty.call(options, modalidad)) return new Response('Not found', { status: 404 });

  const localeParam = request.nextUrl.searchParams.get('lang');
  const locale = localeParam === 'zh' || localeParam === 'es' ? localeParam : 'en';
  if (locale === 'zh') {
    return Response.redirect(new URL(`/estudios/zh/Vermilion_Estudios_Ecuador_${modalidad}.pdf`, request.url));
  }
  const selected = options[modalidad as keyof typeof options];
  const tour = prepareStudyPdfTour(selected.tour, locale, selected.en);
  const pdf = await buildPDFForTour(tour, locale);
  const filename = `Vermilion_Ecuador_Study_${modalidad}_${locale}.pdf`;

  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
