/**
 * Genera los PDF de viajes de estudios Ecuador 2023 con el generador de tours (buildPDFForTour).
 * Uso: npm run estudios:pdf
 * Entrada: data/estudios/ecuador-2023-{lujo,valor,economico}.ts (tipo Tour, textos LocalizedString es/zh)
 * Salida:  public/estudios/Vermilion_Estudios_Ecuador_{lujo|valor|economico}_{es|zh}.pdf
 */
import fs from 'fs';
import path from 'path';
import { buildPDFForTour } from './generate-all-pdfs';
import { TOUR_ESTUDIOS_LUJO } from '../data/estudios/ecuador-2023-lujo';
import { TOUR_ESTUDIOS_VALOR } from '../data/estudios/ecuador-2023-valor';
import { TOUR_ESTUDIOS_ECONOMICO } from '../data/estudios/ecuador-2023-economico';

const OUTPUT_DIR = path.resolve('public/estudios');
const IDIOMAS = ['es', 'zh'] as const;

const MODALIDADES = [
  { tour: TOUR_ESTUDIOS_LUJO, archivo: 'lujo' },
  { tour: TOUR_ESTUDIOS_VALOR, archivo: 'valor' },
  { tour: TOUR_ESTUDIOS_ECONOMICO, archivo: 'economico' },
];

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  for (const { tour, archivo } of MODALIDADES) {
    for (const idioma of IDIOMAS) {
      const filePath = path.join(OUTPUT_DIR, `Vermilion_Estudios_Ecuador_${archivo}_${idioma}.pdf`);
      const pdfBuffer = await buildPDFForTour(tour, idioma);
      fs.writeFileSync(filePath, pdfBuffer);
      console.log(`${path.basename(filePath)} (${(pdfBuffer.length / 1024).toFixed(1)} KB)`);
    }
  }
  process.exit(0);
}

main().catch(err => {
  console.error('Error generando PDF de estudios:', err);
  process.exit(1);
});
