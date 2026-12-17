/**
 * Genera las tres modalidades en un idioma seleccionado.
 * Uso: npm run estudios:pdf -- es|en|zh
 * Entrada: data/estudios/ecuador-2023-{lujo,valor,economico}.ts (tipo Tour, textos LocalizedString es/zh)
 * Salida: public/estudios/{idioma}/Vermilion_Estudios_Ecuador_{lujo|valor|economico}.pdf
 */
import fs from 'fs';
import path from 'path';
import { buildPDFForTour } from './generate-all-pdfs';
import { TOUR_ESTUDIOS_LUJO } from '../data/estudios/ecuador-2023-lujo';
import { TOUR_ESTUDIOS_VALOR } from '../data/estudios/ecuador-2023-valor';
import { TOUR_ESTUDIOS_ECONOMICO } from '../data/estudios/ecuador-2023-economico';
import enEconomico from '../data/estudios/ecuador-2023/en-economico.json';
import enLujo from '../data/estudios/ecuador-2023/en-lujo.json';
import enValor from '../data/estudios/ecuador-2023/en-valor.json';
import { prepareStudyPdfTour } from './estudios/prepare-study-pdf';

const requestedLocale = process.argv[2];
const IDIOMAS = ['es', 'en', 'zh'] as const;
const idioma = IDIOMAS.includes(requestedLocale as (typeof IDIOMAS)[number]) ? requestedLocale as (typeof IDIOMAS)[number] : 'es';
const OUTPUT_DIR = path.resolve('public/estudios', idioma);

const MODALIDADES = [
  { tour: TOUR_ESTUDIOS_LUJO, archivo: 'lujo', en: enLujo },
  { tour: TOUR_ESTUDIOS_VALOR, archivo: 'valor', en: enValor },
  { tour: TOUR_ESTUDIOS_ECONOMICO, archivo: 'economico', en: enEconomico },
];

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const { tour, archivo, en } of MODALIDADES) {
    const filePath = path.join(OUTPUT_DIR, `Vermilion_Estudios_Ecuador_${archivo}.pdf`);
    const preparedTour = prepareStudyPdfTour(tour, idioma, en);
    const pdfBuffer = await buildPDFForTour(preparedTour, idioma);
    fs.writeFileSync(filePath, pdfBuffer);
    console.log(`${path.basename(filePath)} [${idioma}] (${(pdfBuffer.length / 1024).toFixed(1)} KB)`);
  }
  process.exit(0);
}

main().catch(err => {
  console.error('Error generando PDF de estudios:', err);
  process.exit(1);
});
