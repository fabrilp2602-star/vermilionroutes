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
  return {
    id: base.id,
    archivo: base.archivo,
    precioUSD: base.precioUSD,
    nombre: { ...base.nombre, en: en.nombre },
    terminoChino: base.terminoChino,
    tagline: { ...base.tagline, en: en.tagline },
    resumen: { ...base.resumen, en: en.resumen },
    crucero: base.crucero ? { ...base.crucero, en: en.crucero ?? '' } : null,
    hoteles: base.hoteles,
    dias: dias.map((d) => ({ ...d, en: en.dias.find((x) => x.day === d.day)?.en ?? d.es })),
    incluidos: { ...base.incluidos, en: en.incluidos },
    excluidos: { ...base.excluidos, en: en.excluidos },
  };
}

export const modalidadesEstudios: Modalidad[] = [
  construir({ base: lujo as unknown as Fuente['base'], dias: diasLujo as Dia[], en: enLujo as unknown as Fuente['en'] }),
  construir({ base: valor as unknown as Fuente['base'], dias: diasValor as Dia[], en: enValor as unknown as Fuente['en'] }),
  construir({ base: economico as unknown as Fuente['base'], dias: diasEconomico as Dia[], en: enEconomico as unknown as Fuente['en'] }),
];
