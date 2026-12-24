/**
 * Consentimiento leído desde el navegador (sin dependencias de Node).
 * El banner (ConsentManager) guarda la elección en localStorage; otros componentes la consultan
 * antes de escribir cookies o almacenamiento no esencial, como la atribución de embajadores.
 */

/** Clave de localStorage donde se guarda la elección: 'accepted' | 'essential'. */
export const CONSENT_STORAGE_KEY = 'vr_privacy_consent_v1';

/** true solo si el visitante aceptó. Devuelve false en el servidor o sin almacenamiento. */
export function hasAcceptedConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'accepted';
  } catch {
    return false;
  }
}
