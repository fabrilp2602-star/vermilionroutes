import { STUDY_I18N, type StudyLocale } from './i18n';

export type PageLang = StudyLocale;

export interface UiStrings {
  eyebrow: string;
  h1: string;
  intro: string;
  selectorTitle: string;
  selectorHint: string;
  perPerson: string;
  priceValidity: string;
  priceFrom: string;
  pricePerPerson: string;
  itineraryTitle: string;
  itineraryHint: string;
  day: string;
  dayPlural: string;
  dayCountOne: string;
  dayCountMany: string;
  lodgingLabel: string;
  mealsLabel: string;
  transportLabel: string;
  transportValue: string;
  zonas: Record<'quito' | 'otavalo' | 'amazonia' | 'galapagos', string>;
  servicesTitle: string;
  included: string;
  notIncluded: string;
  continental: string;
  galapagos: string;
  amazonia: string;
  downloadsTitle: string;
  downloadsHint: string;
  downloadLabel: string;
  noticeTitle: string;
  noticeBody: string;
  reserveLabel: string;
  reserveHint: string;
  checkoutTitle: string;
  reserveTravelDate: string;
  reserveTravelers: string;
  reserveTotal: string;
  reserveContinue: string;
  reserveCancel: string;
  reserveClose: string;
  heroCta1: string;
  heroCta2: string;
  heroCta3: string;
  heroCta4: string;
  viewPrices: string;
  photoCredit: string;
}

const UI_BASE: Record<'es' | 'zh' | 'en', UiStrings> = {
  es: {
    eyebrow: 'Programa académico internacional',
    h1: 'Viaje de estudios a Ecuador y Galápagos',
    intro: '22 días de inmersión total: Quito colonial, selva amazónica, cumbres andinas y el santuario natural de las Galápagos. Tres modalidades diseñadas para distintos presupuestos — compara, elige y vive la experiencia.',
    selectorTitle: 'Elige tu modalidad',
    selectorHint: 'Precio por persona en USD, vigente para 2026–2027.',
    perPerson: 'por persona',
    priceValidity: 'Precio vigente 2026–2027',
    priceFrom: 'Desde',
    pricePerPerson: 'por persona · USD',
    itineraryTitle: 'Itinerario día a día',
    itineraryHint: 'Recorre cada día del programa con imágenes, actividades y alojamiento.',
    day: 'Día',
    dayPlural: 'Días',
    dayCountOne: 'día',
    dayCountMany: 'días',
    lodgingLabel: 'Alojamiento',
    mealsLabel: 'Comidas incluidas',
    transportLabel: 'Transporte',
    transportValue: 'Según itinerario',
    zonas: {
      quito: 'Quito y alrededores',
      otavalo: 'Otavalo y La Calera',
      amazonia: 'Amazonía y Andes',
      galapagos: 'Galápagos',
    },
    servicesTitle: 'Qué incluye el programa',
    included: 'Incluido',
    notIncluded: 'No incluido',
    continental: 'Ecuador continental',
    galapagos: 'Islas Galápagos',
    amazonia: 'Amazonía',
    downloadsTitle: 'Programa completo en PDF',
    downloadsHint: 'Descarga el itinerario detallado de cada modalidad.',
    downloadLabel: 'Descargar PDF',
    noticeTitle: 'Precios 2026–2027 confirmados',
    noticeBody: 'Las tarifas pueden ajustarse por variaciones de temporada. Te recomendamos confirmar disponibilidad con anticipación para garantizar tu lugar.',
    reserveLabel: 'Reservar esta modalidad',
    reserveHint: 'Elige tu fecha de salida y el número de viajeros. En el siguiente paso verás el desglose del precio y las opciones de pago.',
    checkoutTitle: 'Reserva · Viaje de estudios Ecuador',
    reserveTravelDate: 'Fecha de salida',
    reserveTravelers: 'Número de viajeros',
    reserveTotal: 'Total estimado',
    reserveContinue: 'Continuar al pago',
    reserveCancel: 'Cancelar',
    reserveClose: 'Cerrar',
    heroCta1: 'Ver el programa completo',
    heroCta2: 'Consultar por WhatsApp',
    heroCta3: 'Reservar mi lugar',
    heroCta4: 'Agendar una cita',
    viewPrices: 'Ver las 3 modalidades y precios',
    photoCredit: 'Foto',
  },
  zh: {
    eyebrow: '游学行程',
    h1: '厄瓜多尔与加拉帕戈斯游学',
    intro: '为期22天的行程，连接基多、亚马逊雨林、巴尼奥斯、钦博拉索与加拉帕戈斯群岛。可比较三种方案，查看每日行程，并下载完整 PDF。',
    selectorTitle: '选择您的行程方案',
    selectorHint: '每人价格（USD），2026 至 2027 年有效。',
    perPerson: '每人',
    priceValidity: '2026–2027 年有效价格',
    priceFrom: '起价',
    pricePerPerson: '每人 · USD',
    itineraryTitle: '每日行程',
    itineraryHint: '按天查看行程、图片、活动与住宿安排。',
    day: '第',
    dayPlural: '第',
    dayCountOne: '天',
    dayCountMany: '天',
    lodgingLabel: '入住酒店',
    mealsLabel: '膳食',
    transportLabel: '交通',
    transportValue: '按行程安排',
    zonas: {
      quito: '基多及周边',
      otavalo: '奥塔瓦洛与拉卡莱拉',
      amazonia: '亚马逊与安第斯',
      galapagos: '加拉帕戈斯',
    },
    servicesTitle: '包含与不包含项目',
    included: '包含项目',
    notIncluded: '不包含项目',
    continental: '厄瓜多尔大陆',
    galapagos: '加拉帕戈斯（Galapagos）群岛',
    amazonia: '亚马逊雨林',
    downloadsTitle: '下载 PDF 行程',
    downloadsHint: '每个方案一份文件。',
    downloadLabel: '下载 PDF',
    noticeTitle: '2026–2027 年有效价格',
    noticeBody: '价格可能调整，预订前请确认当前报价与可用性。',
    reserveLabel: '预订此方案',
    reserveHint: '请选择出行日期与人数。下一步可查看总价并选择付款方式。',
    checkoutTitle: '厄瓜多尔游学',
    reserveTravelDate: '出行日期',
    reserveTravelers: '人数',
    reserveTotal: '预估总价',
    reserveContinue: '继续付款',
    reserveCancel: '取消',
    reserveClose: '关闭',
    heroCta1: '查看行程',
    heroCta2: '通过WhatsApp联系',
    heroCta3: '立即预订',
    heroCta4: '预约咨询',
    viewPrices: '查看三种方案与价格',
    photoCredit: '图片',
  },
  en: {
    eyebrow: 'Study trip program',
    h1: 'Study trip to Ecuador and the Galápagos',
    intro: 'A 22-day program across Quito, the Amazon, Baños, Chimborazo and the Galápagos Islands. Compare the three options, review the day-by-day itinerary and download the full program as a PDF.',
    selectorTitle: 'Choose your option',
    selectorHint: 'Price per person in USD, valid for 2026 and 2027.',
    perPerson: 'per person',
    priceValidity: 'Price valid 2026–2027',
    priceFrom: 'From',
    pricePerPerson: 'per person · USD',
    itineraryTitle: 'Day-by-day itinerary',
    itineraryHint: 'Follow every day with its images, activities and accommodation.',
    day: 'Day',
    dayPlural: 'Days',
    dayCountOne: 'day',
    dayCountMany: 'days',
    lodgingLabel: 'Accommodation',
    mealsLabel: 'Meals',
    transportLabel: 'Transport',
    transportValue: 'As scheduled',
    zonas: {
      quito: 'Quito and surroundings',
      otavalo: 'Otavalo and La Calera',
      amazonia: 'Amazon and Andes',
      galapagos: 'Galápagos',
    },
    servicesTitle: 'What is included and not included',
    included: 'Included',
    notIncluded: 'Not included',
    continental: 'Mainland Ecuador',
    galapagos: 'Galápagos Islands',
    amazonia: 'Amazon',
    downloadsTitle: 'Download the program as PDF',
    downloadsHint: 'One document per option.',
    downloadLabel: 'Download PDF',
    noticeTitle: 'Price valid 2026–2027',
    noticeBody: 'Prices may change. Please confirm rates and availability before booking.',
    reserveLabel: 'Book this option',
    reserveHint: 'Choose a travel date and number of travelers. The next step shows the total and payment options.',
    checkoutTitle: 'Study trip to Ecuador',
    reserveTravelDate: 'Travel date',
    reserveTravelers: 'Travelers',
    reserveTotal: 'Estimated total',
    reserveContinue: 'Continue to payment',
    reserveCancel: 'Cancel',
    reserveClose: 'Close',
    heroCta1: 'See the program',
    heroCta2: 'Chat on WhatsApp',
    heroCta3: 'Book now',
    heroCta4: 'Schedule a call',
    viewPrices: 'View all 3 options and prices',
    photoCredit: 'Photo',
  },
};

const SUPPORTED_LOCALES: PageLang[] = ['es', 'en', 'fr', 'de', 'zh', 'it', 'pt', 'ja'];

export const UI: Record<PageLang, UiStrings> = Object.fromEntries(
  SUPPORTED_LOCALES.map((locale) => [locale, {
    ...UI_BASE[locale === 'es' || locale === 'zh' ? locale : 'en'],
    ...STUDY_I18N[locale],
  }]),
) as Record<PageLang, UiStrings>;

/** La interfaz tiene ocho idiomas; el texto completo del programa existe actualmente en español, inglés y chino. */
export function pageLangFor(locale: string): PageLang {
  if (SUPPORTED_LOCALES.includes(locale as PageLang)) return locale as PageLang;
  return 'en';
}
