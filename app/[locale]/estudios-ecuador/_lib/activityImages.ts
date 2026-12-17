import type { Dia } from './types';
import type { PageLang } from './ui';
export interface DayImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  credit?: {
    author: string;
    authorUrl: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
  };
}

interface ImageRule {
  pattern: RegExp;
  candidates: DayImage[];
}

const IMAGE_RULES: ImageRule[] = [
  { pattern: /papallacta|termas|thermal/, candidates: [
    { src: '/images/tours/16-9/papallacta-laguna-16-9.webp', alt: 'Laguna de Papallacta' },
    { src: '/images/tours/16-9/papallacta-lagunas-paramo-16-9.webp', alt: 'Páramo de Papallacta' },
    { src: '/images/tours/16-9/papallacta-volcan-16-9.webp', alt: 'Volcán cercano a Papallacta' },
  ] },
  { pattern: /mitad del mundo|intinan|ecuatorial|赤道纪念碑|赤道线/, candidates: [
    {
      src: '/images/tours/16-9/mitad-del-mundo-16-9.webp',
      alt: 'Monumento de la Mitad del Mundo en Ecuador',
    },
  ] },
  { pattern: /panecillo|virgen de quito|面包山|基多圣母/, candidates: [
    {
      src: '/images/tours/landmarks/el-panecillo-quito.jpg',
      alt: 'Virgen de El Panecillo en Quito',
      width: 1280,
      height: 854,
      credit: {
        author: 'Maros Mraz',
        authorUrl: 'https://commons.wikimedia.org/wiki/User:Maros',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:El_Panecillo,_Quito_-_1.jpg',
        license: 'CC BY-SA 3.0',
        licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
      },
    },
  ] },
  { pattern: /quito|colonial|compañía|compania|san francisco|panecillo/, candidates: [
    { src: '/images/tours/16-9/quito-iglesia-la-compania-16-9.webp', alt: 'Iglesia de La Compañía en Quito' },
    { src: '/images/tours/16-9/quito-iglesia-de-san-francisco-16-9.webp', alt: 'Iglesia de San Francisco en Quito' },
    { src: '/images/tours/16-9/quito-colonial-16-9.webp', alt: 'Centro histórico de Quito' },
  ] },
  { pattern: /otavalo|mercado|calera|comunit/, candidates: [
    { src: '/images/tours/16-9/otavalo-market-16-9.webp', alt: 'Mercado de Otavalo' },
    { src: '/images/tours/16-9/otavalo-market-16-9.1.webp', alt: 'Artesanías de Otavalo' },
    { src: '/images/tours/16-9/otavalo-peguche-16-9.webp', alt: 'Peguche y Otavalo' },
  ] },
  { pattern: /cotopaxi/, candidates: [
    { src: '/images/tours/16-9/cotopaxi-volcano-16-9.webp', alt: 'Volcán Cotopaxi' },
    { src: '/images/tours/16-9/cotopaxi-volcano-16-9.1.webp', alt: 'Paisaje del Cotopaxi' },
  ] },
  { pattern: /chimborazo/, candidates: [
    { src: '/images/tours/16-9/chimborazo-volcano-16-9.webp', alt: 'Volcán Chimborazo' },
    { src: '/images/tours/16-9/chimborazo-volcano-16-9.2.webp', alt: 'Reserva del Chimborazo' },
  ] },
  { pattern: /baños|banos|pailón|pailon/, candidates: [
    { src: '/images/tours/16-9/pailon-del-diablo-16-9.webp', alt: 'Pailón del Diablo' },
  ] },
  { pattern: /quilotoa/, candidates: [
    { src: '/images/tours/16-9/laguna-quilotoa-16-9.webp', alt: 'Laguna del Quilotoa' },
  ] },
  { pattern: /amazon|tena|selva|canoa|paikawe|cuyabeno/, candidates: [
    { src: '/images/tours/16-9/amazon-river-16-9.webp', alt: 'Río de la Amazonía ecuatoriana' },
    { src: '/images/tours/16-9/amazon-cuyabeno-16-9.webp', alt: 'Reserva amazónica de Cuyabeno' },
    { src: '/images/tours/16-9/amazon-nutria-16-9.webp', alt: 'Fauna de la Amazonía' },
  ] },
  { pattern: /baltra/, candidates: [
    { src: '/images/tours/16-9/galapagos-baltra-island-16-9.webp', alt: 'Isla Baltra' },
  ] },
  { pattern: /isabela|sierra negra|punta moreno|bahía elizabeth|bahia elizabeth|elizabeth bay|bahía urbina|bahia urbina/, candidates: [
    { src: '/images/tours/16-9/galapagos-isabela-island-16-9.webp', alt: 'Isla Isabela' },
    { src: '/images/tours/16-9/galapagos-isabela-island-16-9.1.webp', alt: 'Costa de Isabela' },
  ] },
  { pattern: /tintorera/, candidates: [
    { src: '/images/tours/16-9/galapagos-tintoreras16-9.webp', alt: 'Tintoreras' },
  ] },
  { pattern: /grietas/, candidates: [
    { src: '/images/tours/16-9/galapagos-las-grietas-16-9.webp', alt: 'Las Grietas' },
  ] },
  { pattern: /flamingo/, candidates: [
    { src: '/images/tours/16-9/galapagos-flamenco-isabela-16-9.webp', alt: 'Flamencos de Galápagos' },
  ] },
  { pattern: /santa fe|pinzón|pinzon/, candidates: [
    { src: '/images/tours/16-9/santa-fe-island-16-9.webp', alt: 'Isla Santa Fe' },
  ] },
  { pattern: /tortuga|santa cruz|charles darwin/, candidates: [
    { src: '/images/tours/16-9/galapagos-tortuga-gigante-16-9.webp', alt: 'Tortugas gigantes' },
    { src: '/images/tours/16-9/galapagos-tortuga-gigante-16-9.1.webp', alt: 'Tortuga gigante de Galápagos' },
    { src: '/images/tours/16-9/galapagos-tortuga-gigante-rostro-16-9.webp', alt: 'Rostro de tortuga gigante' },
  ] },
  { pattern: /piquero|patas azules/, candidates: [
    { src: '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.webp', alt: 'Piquero de patas azules' },
    { src: '/images/tours/16-9/galapagos-piquero-patas-azules-16-9.1.webp', alt: 'Piqueros de Galápagos' },
  ] },
];

export function imagesForDay(day: Dia, lang: PageLang, usedImages: Set<string>): DayImage[] {
  const searchable = day[lang].bloques.flatMap((block) => [block.titulo, block.texto]).join(' ').toLowerCase();

  const special = day.day === 1 ? '/estudios/fotos/quito.jpg'
    : /la calera|拉卡莱拉/.test(searchable) ? '/images/tours/16-9/otavalo-market-16-9.2.webp'
    : /caminata nocturna|night walk/.test(searchable) ? '/images/tours/9-16/amazon-cocodrilo-9-16.webp'
    : /día libre para descubrir|explore quito/.test(searchable) ? '/images/experience/group-exploring-quito-city-park.webp'
    : /centro histórico de quito|quito colonial/.test(searchable) ? '/images/tours/16-9/quito-iglesia-la-compania-16-9.webp'
    : null;
  if (special && !usedImages.has(special)) {
    usedImages.add(special);
    return [{src:special,alt:day[lang].bloques[0].titulo}];
  }
  const selected: DayImage[] = [];
  for (const rule of IMAGE_RULES) {
    if (!rule.pattern.test(searchable)) continue;
    const candidate = rule.candidates.find((image) => !usedImages.has(image.src));
    if (candidate) {
      selected.push(candidate);
      usedImages.add(candidate.src);
    }
    if (selected.length === 1) break;
  }
  return selected;
}
