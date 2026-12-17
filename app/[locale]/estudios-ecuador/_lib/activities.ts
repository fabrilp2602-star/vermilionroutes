import type { Dia } from './types';
import type { PageLang } from './ui';
import { STUDY_PERIODS } from './i18n';

interface TimelineActivity {
  day: Dia;
  period?: string;
  last?: boolean;
}

const CONTENT_LANG: Record<PageLang, 'es' | 'en' | 'zh'> = {
  es: 'es', en: 'en', zh: 'zh', fr: 'en', de: 'en', it: 'en', pt: 'en', ja: 'en',
};

function normalizePlace(value: string): string {
  return value.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
}

function localizePeriod(period: string | undefined, lang: PageLang): string | undefined {
  if (!period) return undefined;
  const normalized = normalizePlace(period);
  const key = /^(morning|manana|上午|午前)$/.test(normalized) ? 'morning'
    : /^(afternoon|tarde|下午|午後)$/.test(normalized) ? 'afternoon'
      : /^(evening|night|noche|晚上|夜)$/.test(normalized) ? 'evening' : null;
  return key ? STUDY_PERIODS[lang][key] : period;
}

function activityTitle(base: string, text: string, index: number, count: number): string {
  if (/^kichwa Hoy/.test(text)) return 'Tena y la visita a la comunidad kichwa';
  if (/^Baños Este día/.test(text)) return 'Chocolate artesanal y traslado a Baños';
  if (/^Después visitaremos el Museo Intiñan/.test(text)) return 'Museo Intiñan';
  if (/caminata nocturna/i.test(text)) return 'Caminata nocturna opcional';
  if (/night walk/i.test(text)) return 'Optional night walk';
  if (/^El Panecillo es/.test(text)) return 'El Panecillo';
  if (/^Después de(?:l| un) almuerzo local/i.test(text)) return 'Centro histórico de Quito';
  if (/^Por la mañana/i.test(text) && /intercambio|escolar/i.test(base)) return 'Intercambio escolar';
  if (/Museo del Banco Central/i.test(text)) return 'Museos de Quito';
  if (/^Por la noche.*Fernandina/i.test(text)) return 'Navegación hacia Fernandina';
  if (/^Mañana tranquila/.test(text)) return 'Baños y cascada del Pailón del Diablo';
  if (/^Mañana libre/.test(text)) return 'Mañana libre';
  if (/^Por la tarde.*bicicletas/.test(text)) return 'Recorrido en bicicleta por Isabela';
  if (/^La jornada comienza en el muelle/.test(text)) return 'Isabela y el islote Tintoreras';
  if (/^Por la tarde regresaremos a Quito/.test(text)) return 'Regreso a Quito';
  const place = /^(?:Mañana|Tarde)[:·]\s*([^.,:]+)/i.exec(text);
  if (place && place[1].length < 48) return place[1][0].toUpperCase()+place[1].slice(1);
  if (count === 1 && !/^(Mañana|Tarde)[:·]/i.test(text)) return base;
  const parts = base.split(/\s*\/\s*/).map((part) => part.trim()).filter(Boolean);
  if (count > 1 && parts.length === count) return parts[index];
  const firstSentence = text.split(/[.!?。]/, 1)[0].trim();
  return firstSentence.length > 2 && firstSentence.length <= 48 ? firstSentence : base;
}

function splitTimedText(text: string, lang: PageLang): { period: string; text: string }[] {
  const contentLang = CONTENT_LANG[lang];
  const expressions = {
    es: [
      {label:'Mañana',pattern:/(?:^|(?<=[.!?])\s+)(?=(?:temprano )?(?:por la mañana|esta mañana|mañana\b))/i},
      {label:'Tarde',pattern:/(?<=[.!?])\s+(?=después de(?:l| un) almuerzo|por la tarde|tarde\s*[:·])/i},
      {label:'Noche',pattern:/(?<=[.!?])\s+(?=por la noche|noche\s*[:·]|(?:actividad opcional:\s*)?caminata nocturna)/i},
    ],
    en: [
      {label:'Morning',pattern:/^(?=(?:in the |this )?morning)/i},
      {label:'Afternoon',pattern:/(?<=[.!?])\s+(?=after (?:a local )?lunch|in the afternoon|afternoon\s*[:·])/i},
      {label:'Evening',pattern:/(?<=[.!?])\s+(?=in the evening|evening\s*[:·]|optional (?:activity|night walk))/i},
    ],
    zh: [
      {label:'上午',pattern:/^(?=今天早上|上午)/},
      {label:'下午',pattern:/(?<=。)\s*(?=当地午餐后|午餐后|下午)/},
      {label:'晚上',pattern:/(?<=。)\s*(?=晚上|夜间)/},
    ],
  };
  const markers = expressions[contentLang]
    .flatMap((item) => {
      const match = item.pattern.exec(text);
      return match ? [{ index: match.index + match[0].length, period: item.label, end: match.index }] : [];
    })
    .sort((a, b) => a.end - b.end);
  if (markers.length === 0) return [{ period: '', text: text.trim() }];
  const leadingText = text.slice(0, markers[0].end).trim();
  const timedParts = markers.map((marker, index) => ({
    period: marker.period,
    text: text.slice(marker.index, markers[index + 1]?.end ?? text.length).trim(),
  })).filter((item) => item.text.length > 0);
  return leadingText ? [{ period: '', text: leadingText }, ...timedParts] : timedParts;
}

export function activitiesForDay(day: Dia, lang: PageLang): TimelineActivity[] {
  const contentLang = CONTENT_LANG[lang];
  const blocks = day[contentLang].bloques;
  const activities: { title: string; period?: string; text: string }[] = [];
  for (const block of blocks) {
    const continuation = /^(?:continuación|continuation|继续)\s*[:：·]/i.test(block.titulo);
    const continuationPlace = block.titulo.replace(/^(?:continuación|continuation|继续)\s*[:：·]\s*/i, '').trim();
    const titlePeriod = /^(mañana|tarde|noche|morning|afternoon|evening|上午|下午|晚上)\s*[:：·]\s*/i.exec(block.titulo);
    const title = block.titulo.replace(/^(?:continuación|continuation|继续)\s*[:：·]\s*/i, '').replace(/^(?:mañana|tarde|noche|morning|afternoon|evening|上午|下午|晚上)\s*[:：·]\s*/i, '').trim();
    const chunks = splitTimedText(block.texto, contentLang);
    if (contentLang === 'es') {
      for (const [marker, heading] of [['El Panecillo es una','El Panecillo'],['La jornada permitirá','Museos de Quito'],['Durante esta jornada','Museos de Quito']]) {
        const last = chunks.at(-1);
        const at = last?.text.indexOf(marker) ?? -1;
        if (last && at > 0) {
          chunks.push({period: heading === 'El Panecillo' ? 'Tarde' : '', text:last.text.slice(at)});
          last.text = last.text.slice(0,at).trim();
        }
      }
    }
    const previous = activities[activities.length - 1];
    const samePlace = continuation && previous && normalizePlace(`${previous.title} ${previous.text}`).includes(normalizePlace(continuationPlace));
    if (samePlace) {
      previous.text += ` ${chunks.map((item) => item.text).join(' ')}`;
      continue;
    }
    if (chunks.length > 1) {
      chunks.forEach((chunk, index) => activities.push({
        title: activityTitle(title, chunk.text, index, chunks.length),
        period: chunk.period || titlePeriod?.[1],
        text: chunk.text,
      }));
    } else if (titlePeriod || chunks[0]?.period) {
      const text = chunks[0]?.text ?? block.texto;
      activities.push({ title: activityTitle(title, text, 0, 1), period: titlePeriod?.[1] ?? chunks[0]?.period, text });
    } else {
      activities.push({ title: activityTitle(title,block.texto,0,1), period: continuation ? previous?.period : undefined, text: chunks[0]?.text ?? block.texto });
    }
  }
  if (!activities.length) return [{ day }];
  return activities.map((activity, i) => {
    const section = { ...day[contentLang], bloques: [{ titulo: activity.title, texto: activity.text }] };
    return {
      last: i === activities.length - 1,
      period: localizePeriod(activity.period, lang),
      day: { ...day, date: '', [contentLang]: section, [lang]: section },
    };
  });
}
