// Acceso a los textos legales por idioma. Solo para servidor (páginas, API y correos):
// no importar desde componentes cliente, para no cargar los 8 diccionarios en el navegador.
import type { LegalCopy } from './types';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { de } from './locales/de';
import { it } from './locales/it';
import { pt } from './locales/pt';
import { ja } from './locales/ja';
import { zh } from './locales/zh';

export type { LegalBlock, LegalCopy, LegalDocument, LegalLink, LegalSection } from './types';

const COPY: Record<string, LegalCopy> = { en, es, fr, de, it, pt, ja, zh };

/** Textos legales del idioma pedido. Si el idioma no existe, usa inglés. */
export function getLegalCopy(locale: string): LegalCopy {
  return COPY[locale] ?? en;
}
