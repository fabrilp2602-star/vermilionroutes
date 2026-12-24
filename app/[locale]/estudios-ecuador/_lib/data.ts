// Datos del estudio Ecuador 2023
import diasLujo from '@/data/estudios/ecuador-2023/dias-lujo.json';
import diasValor from '@/data/estudios/ecuador-2023/dias-valor.json';
import diasEconomico from '@/data/estudios/ecuador-2023/dias-economico.json';
import lujo from '@/data/estudios/ecuador-2023/lujo.json';
import valor from '@/data/estudios/ecuador-2023/valor.json';
import economico from '@/data/estudios/ecuador-2023/economico.json';
import enLujo from '@/data/estudios/ecuador-2023/en-lujo.json';
import enValor from '@/data/estudios/ecuador-2023/en-valor.json';
import enEconomico from '@/data/estudios/ecuador-2023/en-economico.json';
import type { Dia, Modalidad } from './types';

/** Datos de una modalidad en un idioma: nombre, resumen, crucero, inclusiones y dias (texto literal del PDF). */
interface Fuente {
  base: { id: string; archivo: Modalidad['archivo']; precioUSD: number; nombre: { es: string; zh: string }; terminoChino: string; tagline: { es: string; zh: string }; resumen: { es: string; zh: string }; crucero: { es: string; zh: string } | null; hoteles: string[]; incluidos: Modalidad['incluidos']; excluidos: Modalidad['excluidos'] };
  dias: Dia[];
  en: {
    nombre: string;
    tagline: string;
    resumen: string;
    crucero: string | null;
    incluidos: Modalidad['incluidos']['es'];
    excluidos: Modalidad['excluidos']['es'];
    dias: { day: number; en: Dia['en'] }[];
  };
}

function construir({ base, dias, en }: Fuente): Modalidad {
  const extraLocaleText = (english: Dia['en']) => ({ fr: english, de: english, it: english, pt: english, ja: english });
  const englishByDay = (day: number) => en.dias.find((x) => x.day === day)?.en ?? dias.find((x) => x.day === day)!.es;
  const extraLocaleLists = (items: Modalidad['incluidos']['en']) => ({ fr: items, de: items, it: items, pt: items, ja: items });
  return {
    id: base.id,
    archivo: base.archivo,
    precioUSD: base.precioUSD,
    nombre: { ...base.nombre, en: en.nombre, fr: en.nombre, de: en.nombre, it: en.nombre, pt: en.nombre, ja: en.nombre },
    terminoChino: base.terminoChino,
    tagline: { ...base.tagline, en: en.tagline, fr: en.tagline, de: en.tagline, it: en.tagline, pt: en.tagline, ja: en.tagline },
    resumen: { ...base.resumen, en: en.resumen, fr: en.resumen, de: en.resumen, it: en.resumen, pt: en.resumen, ja: en.resumen },
    crucero: base.crucero ? { ...base.crucero, en: en.crucero ?? '', fr: en.crucero ?? '', de: en.crucero ?? '', it: en.crucero ?? '', pt: en.crucero ?? '', ja: en.crucero ?? '' } : null,
    hoteles: base.hoteles,
    dias: dias.map((d) => {
      const english = englishByDay(d.day);
      return { ...d, en: english, ...extraLocaleText(english) };
    }),
    incluidos: { ...base.incluidos, en: en.incluidos, ...extraLocaleLists(en.incluidos) },
    excluidos: { ...base.excluidos, en: en.excluidos, ...extraLocaleLists(en.excluidos) },
  };
}

export const modalidadesEstudios: Modalidad[] = [
  construir({ base: lujo as unknown as Fuente['base'], dias: diasLujo as Dia[], en: enLujo as unknown as Fuente['en'] }),
  construir({ base: valor as unknown as Fuente['base'], dias: diasValor as Dia[], en: enValor as unknown as Fuente['en'] }),
  construir({ base: economico as unknown as Fuente['base'], dias: diasEconomico as Dia[], en: enEconomico as unknown as Fuente['en'] }),
];
