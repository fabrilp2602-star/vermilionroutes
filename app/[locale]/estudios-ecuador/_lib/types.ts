export type Idioma = 'es' | 'en' | 'fr' | 'de' | 'zh' | 'it' | 'pt' | 'ja';

/** Un bloque de un dia: su encabezado del PDF y el texto literal debajo. */
export interface Bloque {
  titulo: string;
  texto: string;
}

export interface DiaTexto {
  bloques: Bloque[];
  alojamiento: string | null;
  comidas: string | null;
}

export interface Dia {
  day: number;
  date: string;
  es: DiaTexto;
  zh: DiaTexto;
  en: DiaTexto;
  fr: DiaTexto;
  de: DiaTexto;
  it: DiaTexto;
  pt: DiaTexto;
  ja: DiaTexto;
}

export interface Listas {
  continental: string[];
  galapagos: string[];
  amazonia: string[];
}

export interface Modalidad {
  id: string;
  archivo: 'lujo' | 'valor' | 'economico';
  precioUSD: number;
  nombre: Record<Idioma, string>;
  terminoChino: string;
  tagline: Record<Idioma, string>;
  resumen: Record<Idioma, string>;
  crucero: Record<Idioma, string> | null;
  hoteles: string[];
  dias: Dia[];
  incluidos: Record<Idioma, Listas>;
  excluidos: Record<Idioma, Listas>;
}
