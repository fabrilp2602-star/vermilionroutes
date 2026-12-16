import type { Modalidad } from '../_lib/types';
import type { PageLang, UiStrings } from '../_lib/ui';
import { ItinerarioTimeline } from './ItinerarioTimeline';

interface Props {
  modalidad: Modalidad;
  lang: PageLang;
  ui: UiStrings;
}

/** Itinerario lineal, con un día por bloque y alternancia de imágenes. */
export function ItinerarioDias({ modalidad, lang, ui }: Props) {
  return (
    <ItinerarioTimeline key={modalidad.id} modalidad={modalidad} lang={lang} ui={ui} />
  );
}
