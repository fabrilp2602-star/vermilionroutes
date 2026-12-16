import type { Dia } from './types';

/** Zonas del mapa del proyecto (docs/mapa-estudios-ecuador-pdfs.md), en orden de itinerario. */
export type ZonaId = 'quito' | 'otavalo' | 'amazonia' | 'galapagos';
export const ZONAS: ZonaId[] = ['quito', 'otavalo', 'amazonia', 'galapagos'];

// Clasificacion sobre los encabezados en espanol de cada dia (el texto completo no se usa para no mezclar zonas).
const REGLAS: [ZonaId, RegExp][] = [
  ['galapagos', /Galápagos|Crucero|Baltra|Isabela|Santa Cruz|Santiago/i],
  ['amazonia', /Tena|Baños|Chimborazo|Cotopaxi|Parque Nacional|trabajo social|Andaluza|Samari|Sangay|Suchipakari/i],
  ['otavalo', /Otavalo|comunitari|La Calera/i],
  ['quito', /Quito|Intercambio|museo|Panecillo|Mitad del Mundo|colonial|aeropuerto|Vuelo|Llegada/i],
];
// Si el encabezado no decide, se usa el alojamiento.
const REGLAS_ALOJAMIENTO: [ZonaId, RegExp][] = [
  ['galapagos', /Crucero|Ikala/i],
  ['amazonia', /Suchipakari|Samari|Sangay|Andaluza/i],
  ['otavalo', /Otavalo/i],
];

export function zonaDelDia(d: Dia): ZonaId {
  const titulos = d.es.bloques.map((b) => b.titulo).join(' / ');
  for (const [zona, re] of REGLAS) if (re.test(titulos)) return zona;
  const aloj = d.es.alojamiento ?? '';
  for (const [zona, re] of REGLAS_ALOJAMIENTO) if (re.test(aloj)) return zona;
  return 'quito';
}

/** Una tarjeta por bloque de dias consecutivos de la misma zona (p. ej. Quito 1 · Quito 4–6 · Quito 14). */
export function agruparPorZona(dias: Dia[]) {
  const grupos: { zona: ZonaId; dias: Dia[] }[] = [];
  for (const d of dias) {
    const zona = zonaDelDia(d);
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.zona === zona && ultimo.dias[ultimo.dias.length - 1].day + 1 === d.day) {
      ultimo.dias.push(d);
    } else {
      grupos.push({ zona, dias: [d] });
    }
  }
  return grupos;
}

/** Comprime numeros consecutivos: [1,4,5,6] -> "1, 4–6". */
export function rangoDias(numeros: number[]): string {
  const partes: string[] = [];
  let i = 0;
  while (i < numeros.length) {
    let j = i;
    while (j + 1 < numeros.length && numeros[j + 1] === numeros[j] + 1) j++;
    partes.push(j > i ? `${numeros[i]}–${numeros[j]}` : `${numeros[i]}`);
    i = j + 1;
  }
  return partes.join(', ');
}
