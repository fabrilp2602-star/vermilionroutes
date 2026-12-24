/**
 * Medición de leads para GA4, Meta Pixel y Google Tag Manager.
 *
 * - GA4 (gtag): evento `generate_lead` con el método y el lugar del clic o del envío.
 * - Meta Pixel: evento `Lead`.
 * - GTM (capa de datos): eventos `quote_form_submitted` (formulario de cotización enviado con
 *   éxito), `vr_form_submit` (otros formularios con éxito) y `vr_whatsapp_click` (clic en WhatsApp).
 *   GTM usa `quote_form_submitted` para la conversión de Google Ads de cotizaciones.
 *
 * Todo respeta el ConsentManager (components/privacy/ConsentManager.tsx): si el visitante
 * RECHAZÓ las cookies opcionales, no se envía nada. Con el banner el consentimiento se
 * guarda en localStorage con el valor 'accepted'.
 */

export type LeadMethod = 'contact_form' | 'quote_email' | 'lead_magnet' | 'ai_concierge' | 'whatsapp';

export interface LeadEventParams {
  method: LeadMethod;
  /** Dónde ocurrió (ej. 'home_contact', 'floating_button', 'tour_modal'). */
  placement?: string;
  /** Tour o destino de interés, si se conoce. */
  item?: string;
}

export interface QuoteFormSubmittedParams extends LeadEventParams {
  form_name?: string;
  destination?: string;
  locale?: string;
  currency?: string;
}

/**
 * Señales de avance del embudo B2C. No contienen nombre, correo ni teléfono:
 * sirven para detectar dónde se pierde una intención comercial antes del lead.
 */
export type CommercialFunnelStep = 'hero_explore' | 'hero_plan' | 'booking_checkout' | 'payment_completed';

export interface CommercialFunnelParams {
  step: CommercialFunnelStep;
  placement: string;
  item?: string;
  value?: number;
  currency?: string;
}

/**
 * Interacciones de producto que no son todavía un lead. Nunca incluye PII y
 * únicamente se envía a las plataformas de terceros con consentimiento.
 */
export type EngagementEvent =
  | 'hero_impression'
  | 'hero_slide_change'
  | 'destination_category_click'
  | 'destination_audio_play'
  | 'tour_card_click'
  | 'planner_started'
  | 'planner_completed'
  | 'email_click'
  | 'phone_click'
  | 'b2b_lead_submitted'
  | 'official_help_click';

export function trackEngagement(
  eventName: EngagementEvent,
  placement: string,
  item?: string,
): void {
  if (!canTrack()) return;

  try {
    const payload = {
      event: eventName,
      placement,
      ...(item ? { item_name: item } : {}),
      page_location: window.location.href,
    };
    pushToDataLayer(payload);
    window.gtag?.('event', eventName, payload);
  } catch {
    // La medición no puede bloquear la navegación ni una conversión.
  }
}

/** Misma clave que usa ConsentManager para guardar la elección. */
const CONSENT_STORAGE_KEY = 'vr_privacy_consent_v1';

function isConsentRejected(): boolean {
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return val === 'essential' || val === 'rejected';
  } catch {
    return false;
  }
}

function hasAnalyticsConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'accepted';
  } catch {
    return false;
  }
}

function canTrack(): boolean {
  return typeof window !== 'undefined' && !isConsentRejected();
}

/** Añade un evento a la capa de datos que lee GTM. */
function pushToDataLayer(payload: Record<string, unknown>): void {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(payload);
}

/** Clic en un enlace de WhatsApp: GA4 `generate_lead` + Meta `Lead` + evento GTM. */
export function trackGenerateLead({ method, placement, item }: LeadEventParams): void {
  if (!canTrack()) return;

  try {
    pushToDataLayer({
      event: 'generate_lead',
      lead_method: method,
      lead_source: placement || method,
      ...(item ? { form_item: item } : {}),
      page_location: window.location.href,
    });
    window.gtag?.('event', 'generate_lead', {
      method,
      lead_source: placement || method,
      ...(item ? { item_name: item } : {}),
      page_location: window.location.href,
    });
    window.fbq?.('track', 'Lead', { content_name: item || method, content_category: method });
  } catch {
    // La analítica nunca debe romper un envío de formulario ni un clic.
  }
}

/** Registra un paso comercial sin convertir un clic en un lead ni almacenar PII. */
export function trackCommercialFunnel({ step, placement, item, value, currency = 'USD' }: CommercialFunnelParams): void {
  if (!canTrack()) return;

  try {
    const payload = {
      event: 'vr_b2c_funnel',
      funnel_step: step,
      placement,
      ...(item ? { item_name: item } : {}),
      ...(typeof value === 'number' ? { value, currency } : {}),
      page_location: window.location.href,
    };
    pushToDataLayer(payload);
    window.gtag?.('event', 'vr_b2c_funnel', payload);
  } catch {
    // La medición no debe impedir que el visitante continúe hacia la reserva.
  }
}

/**
 * Registro del clic en el CRM (servidor). Es propio del sitio: no usa cookies ni guarda datos
 * personales (solo dónde se pulsó, la página y el idioma), así que no depende del banner.
 */
function sendWhatsAppClickToCrm(placement: string): void {
  try {
    const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const body = JSON.stringify({
      type: 'whatsapp_click',
      placement,
      page: typeof window !== 'undefined' ? window.location.pathname : '',
      locale: typeof document !== 'undefined' ? document.documentElement.lang : '',
      campaign: searchParams?.get('utm_campaign') || undefined,
      source: searchParams?.get('utm_source') || undefined,
      ad: searchParams?.get('utm_content') || undefined,
      gclid: searchParams?.get('gclid') || undefined,
    });
    const sent =
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function' &&
      navigator.sendBeacon('/api/analytics/click', new Blob([body], { type: 'application/json' }));
    if (!sent) {
      fetch('/api/analytics/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // Un fallo de registro nunca debe bloquear el enlace a WhatsApp.
  }
}

/** Clic en WhatsApp (enlace wa.me o window.open). Lo usa WhatsAppClickTracker y los botones con window.open. */
export function trackWhatsAppClick(placement: string): void {
  sendWhatsAppClickToCrm(placement);
  if (!canTrack()) return;

  try {
    pushToDataLayer({
      event: 'vr_whatsapp_click',
      lead_source: placement,
      page_location: window.location.href,
    });
  } catch {
    // ignorar
  }
  trackGenerateLead({ method: 'whatsapp', placement });
}

/** Empuja a la capa de datos un formulario enviado CON ÉXITO y lo registra en GA4/Meta. */
function trackSuccessfulForm(
  eventName: 'vr_form_submit' | 'quote_form_submitted',
  { method, placement, item }: LeadEventParams,
): void {
  if (!canTrack()) return;

  try {
    pushToDataLayer({
      event: eventName,
      lead_method: method,
      lead_source: placement || method,
      form_item: item,
      page_location: window.location.href,
    });
  } catch {
    // ignorar
  }
  trackGenerateLead({ method, placement, item });
}

/**
 * Formulario de cotización enviado CON ÉXITO (la respuesta del servidor fue correcta).
 * Llamarlo solo tras confirmar el envío, nunca al pulsar el botón.
 * GTM dispara la conversión de Google Ads con el evento `quote_form_submitted`.
 * Se ejecuta una sola vez por solicitud enviada.
 */
export function trackQuoteFormSubmitted(params: QuoteFormSubmittedParams): void {
  if (typeof window === 'undefined') return;
  if (isConsentRejected()) return;

  try {
    pushToDataLayer({
      event: 'quote_form_submitted',
      form_name: params.form_name || params.placement || 'plan_trip_modal',
      lead_method: params.method,
      lead_source: params.placement || params.method,
      destination: params.destination || params.item || '',
      form_item: params.item,
      locale: params.locale || (typeof document !== 'undefined' ? document.documentElement.lang : ''),
      currency: params.currency || 'USD',
      page_location: window.location.href,
    });
  } catch {
    // La analítica nunca debe romper un flujo de usuario
  }

  trackGenerateLead(params);
}

/**
 * Otros formularios enviados con éxito (guía PDF, banner, modal de Galápagos...).
 * Evento `vr_form_submit`.
 */
export function trackFormSubmit(params: LeadEventParams): void {
  trackSuccessfulForm('vr_form_submit', params);
}
