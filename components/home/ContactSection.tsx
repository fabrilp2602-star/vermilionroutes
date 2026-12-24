'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { filterPhoneInput, isValidEmail, isValidPhone, sanitizeText } from '@/lib/validation';
import { getStoredUserProfile, saveStoredUserProfile } from '@/lib/userProfile';
import { useTranslations, useLocale } from 'next-intl';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { US_CONCIERGE_PHONE, EC_WHATSAPP_PHONE, EC_WHATSAPP_BACKUP_PHONE } from '@/data/bookingTerms';
import { trackEngagement } from '@/lib/analytics/trackLead';

const CONTACT_CHANNELS_I18N: Record<string, { usLine: string; usDesc: string; ecWhatsApp: string; bilingualNotice: string }> = {
  en: {
    usLine: 'US Direct Line / SMS Concierge',
    usDesc: 'Direct traveler care & support',
    ecWhatsApp: 'Ecuador Operations & WhatsApp 24/7',
    bilingualNotice: 'Our Ecuador tour leaders are 100% bilingual in English with official tourism licenses, backed by dedicated care in the US.',
  },
  es: {
    usLine: 'Línea Directa EE.UU. / SMS Concierge',
    usDesc: 'Atención y divulgación directa al viajero',
    ecWhatsApp: 'Operaciones Ecuador & WhatsApp 24/7',
    bilingualNotice: 'Nuestros operadores en Ecuador son 100% bilingües en inglés con licencia turística oficial y soporte de atención en EE.UU.',
  },
  fr: {
    usLine: 'Ligne Directe États-Unis / SMS',
    usDesc: 'Assistance dédiée aux voyageurs',
    ecWhatsApp: 'Opérations Équateur & WhatsApp 24/7',
    bilingualNotice: 'Nos opérateurs en Équateur sont 100% bilingues en anglais avec licence touristique officielle et support aux États-Unis.',
  },
  de: {
    usLine: 'USA Direktleitung / SMS-Concierge',
    usDesc: 'Dedizierte Betreuung & Reiseservice',
    ecWhatsApp: 'Ecuador-Zentrale & WhatsApp 24/7',
    bilingualNotice: 'Unsere Expeditionsleiter in Ecuador sind zu 100% zweisprachig (Englisch) mit offizieller Lizenz und Betreuungsservice in den USA.',
  },
  it: {
    usLine: 'Linea Diretta USA / SMS Concierge',
    usDesc: 'Assistenza diretta ai viaggiatori',
    ecWhatsApp: 'Operazioni Ecuador & WhatsApp 24/7',
    bilingualNotice: 'I nostri operatori in Ecuador sono al 100% bilingui in inglese con licenza turistica ufficiale e supporto dedicato negli Stati Uniti.',
  },
  pt: {
    usLine: 'Linha Direta EUA / SMS Concierge',
    usDesc: 'Atendimento direto ao viajante',
    ecWhatsApp: 'Operações Equador & WhatsApp 24/7',
    bilingualNotice: 'Nossos operadores no Equador são 100% bilíngues em inglês com licença turística oficial e suporte dedicado nos Estados Unidos.',
  },
  ja: {
    usLine: '米国直通ライン / SMSコンシェルジュ',
    usDesc: '専任旅行者サポート＆お問い合わせ',
    ecWhatsApp: 'エクアドル現地運営＆WhatsApp 24/7',
    bilingualNotice: 'エクアドルの現地オペレーターは全員、公認観光ライセンスを保持する英語完全対応ガイドであり、米国サポートデスクと連携しています。',
  },
  zh: {
    usLine: '美国直拨专线 / SMS专属礼宾',
    usDesc: '专属旅行关怀与咨询支持',
    ecWhatsApp: '厄瓜多尔运营总部 & WhatsApp 24/7',
    bilingualNotice: '我们在厄瓜多尔的探险领队与运营团队均持有官方旅游从业执照且具备100%流利英语双语能力，并配备美国本土专属客服团队。',
  },
};

export function ContactSection() {
  const t = useTranslations('contact');
  const locale = useLocale();
  const cc = CONTACT_CHANNELS_I18N[locale] || CONTACT_CHANNELS_I18N['en'];
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    destination: 'Galapagos Islands',
    travelers: '2 Travelers',
    message: '',
  });

  useEffect(() => {
    const stored = getStoredUserProfile();
    if (stored.name || stored.email || stored.phone) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || stored.name || '',
        email: prev.email || stored.email || '',
        phone: prev.phone || stored.phone || '',
      }));
    }

    if (typeof window !== 'undefined' && window.location.hash === '#contact') {
      setTimeout(() => {
        const el = document.getElementById('contact');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 400);
    }
  }, []);

  const [errors, setErrors] = useState<{ name?: string; email?: string; phone?: string; submit?: string }>({});

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const filtered = filterPhoneInput(e.target.value);
    setFormData((prev) => ({ ...prev, phone: filtered }));
    if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: { name?: string; email?: string; phone?: string } = {};

    const cleanName = sanitizeText(formData.name);
    if (!cleanName || cleanName.length < 2) {
      newErrors.name = 'Please enter your name (minimum 2 characters).';
    }

    if (!isValidEmail(formData.email)) {
      newErrors.email = 'Please provide a valid email address.';
    }

    if (formData.phone && !isValidPhone(formData.phone)) {
      newErrors.phone = 'Valid phone format: numbers, spaces, parentheses & leading + only.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setErrors({});

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tourId: 'general-inquiry',
          tourTitle: `Custom Trip to ${formData.destination}`,
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          destination: formData.destination,
          guestsCount: formData.travelers,
          message: formData.message,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to submit request.');
      }

      saveStoredUserProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      });
      setSubmitted(true);
    } catch (err: any) {
      console.warn('API /api/leads contact submission failed, falling back to direct Firestore:', err);
      try {
        // Import diferido: Firestore (~560 KB) solo se descarga si falla el envío normal.
        const { createBookingInFirestore } = await import('@/lib/bookings');
        await createBookingInFirestore({
          tourId: 'general-inquiry',
          tourTitle: `Custom Trip to ${formData.destination}`,
          customerName: formData.name,
          customerEmail: formData.email,
          customerPhone: formData.phone,
          destination: formData.destination,
          guestsCount: formData.travelers,
          message: formData.message,
        });
        setSubmitted(true);
      } catch (fallbackErr: any) {
        console.error('Contact form submission error:', fallbackErr);
        setErrors({ submit: fallbackErr.message || 'Failed to submit request. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-10 md:py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-zinc-200 dark:border-zinc-800/60 scroll-mt-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left Col Info */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="space-y-3">
            <span className="text-emerald-600 text-xs font-bold uppercase tracking-wider block">
              {t('badge')}
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold text-zinc-900 dark:text-white tracking-tight">
              {t('title')}
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed">
              {t('subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
            {/* Ecuador Operations & WhatsApp 24/7 */}
            <div className="min-h-[92px] flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:border-emerald-500/50 hover:shadow-md transition-all group">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-medium block">{cc.ecWhatsApp}</span>
                <a
                  href={`https://wa.me/${EC_WHATSAPP_PHONE.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block font-semibold text-zinc-900 dark:text-white text-sm hover:text-emerald-600 transition-colors"
                >
                  {EC_WHATSAPP_PHONE}
                </a>
                <a
                  href={`https://wa.me/${EC_WHATSAPP_BACKUP_PHONE.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block py-1 text-xs text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 transition-colors"
                >
                  {EC_WHATSAPP_BACKUP_PHONE}
                </a>
              </div>
            </div>

            {/* US Direct Line / SMS Concierge */}
            <a
              href={`tel:${US_CONCIERGE_PHONE.replace(/[^0-9+]/g, '')}`}
              onClick={() => trackEngagement('phone_click', 'home_contact', 'us_concierge')}
              className="min-h-[92px] flex items-center gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:border-amber-500/50 hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-medium block">{cc.usLine}</span>
                <span className="font-semibold text-zinc-900 dark:text-white text-sm group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {US_CONCIERGE_PHONE}
                </span>
              </div>
            </a>

            {/* Official Email */}
            <a
              href="mailto:info@vermilionroutes.com"
              onClick={() => trackEngagement('email_click', 'home_contact', 'info_email')}
              className="min-h-[92px] grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 p-4 rounded-2xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm hover:border-emerald-500/50 hover:shadow-md transition-all group"
            >
              <div className="row-span-1 w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <span className="min-w-0 text-xs text-zinc-400 font-medium block">{t('emailAddress')}</span>
              <span className="col-span-2 min-w-0 font-semibold text-zinc-900 dark:text-white text-[13px] sm:text-sm whitespace-nowrap group-hover:text-emerald-600 transition-colors">
                <span>info</span>
                <span className="text-emerald-600 font-bold">&#64;</span>
                <span>vermilionroutes.com</span>
              </span>
            </a>

            {/* Sede Ecuador (HQ) */}
            <div className="sm:col-span-2 sm:order-5 min-h-[92px] flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-medium block">{t('headquartersEcuador')}</span>
                <span className="font-semibold text-zinc-900 dark:text-white text-sm block leading-snug">
                  {t('addressEcuador')}
                </span>
              </div>
            </div>

            {/* Sede España (Coral Tour) */}
            <div className="sm:order-4 min-h-[92px] flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800/80 shadow-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-zinc-400 font-medium block">{t('officeSpain')}</span>
                <span className="font-semibold text-zinc-900 dark:text-white text-sm block leading-snug">
                  {t('addressSpain')}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col Form */}
        <div className="lg:col-span-7 h-full bg-white dark:bg-zinc-900/80 p-6 sm:p-8 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl">
          {submitted ? (
            <div className="text-center py-12 space-y-4 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">
                {t('success')}
              </h3>
              <p className="text-zinc-600 dark:text-zinc-400 text-sm max-w-md mx-auto">
                {formData.name}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    destination: 'Galapagos Islands',
                    travelers: '2 Travelers',
                    message: ''
                  });
                }}
              >
                Submit another request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-zinc-800/50">
                <h3 className="font-serif font-bold text-xl text-zinc-900 dark:text-white flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                  <span>{t('title')}</span>
                </h3>
                <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full">
                  {t('noCommitment')}
                </span>
              </div>

              {errors.submit && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{errors.submit}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{t('name')} *</label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    autoCapitalize="words"
                    required
                    placeholder="e.g. Eleanor Vance"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      saveStoredUserProfile({ name: e.target.value });
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    suppressHydrationWarning
                    className={`w-full bg-zinc-50 dark:bg-zinc-900/50 border rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors ${
                      errors.name
                        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                        : 'border-zinc-200 dark:border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.name && <p className="text-[11px] text-rose-600 font-medium">{errors.name}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{t('email')} *</label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    placeholder="eleanor@example.com"
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      saveStoredUserProfile({ email: e.target.value });
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    suppressHydrationWarning
                    className={`w-full bg-zinc-50 dark:bg-zinc-900/50 border rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors ${
                      errors.email
                        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                        : 'border-zinc-200 dark:border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.email && <p className="text-[11px] text-rose-600 font-medium">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{t('phone')}</label>
                  <input
                    id="contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    inputMode="tel"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => {
                      handlePhoneChange(e);
                      saveStoredUserProfile({ phone: e.target.value });
                    }}
                    suppressHydrationWarning
                    className={`w-full bg-zinc-50 dark:bg-zinc-900/50 border rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none transition-colors ${
                      errors.phone
                        ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500'
                        : 'border-zinc-200 dark:border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                    }`}
                  />
                  {errors.phone && <p className="text-[11px] text-rose-600 font-medium">{errors.phone}</p>}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-destination" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{t('destination')}</label>
                  <select
                    id="contact-destination"
                    aria-label={t('destination')}
                    value={formData.destination}
                    onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                    suppressHydrationWarning
                    className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="Galapagos Islands">{t('optGalapagos')}</option>
                    <option value="Mainland Ecuador">{t('optMainland')}</option>
                    <option value="Galapagos & Ecuador Combo">{t('optCombo')}</option>
                    <option value="Full Day Excursions">{t('optFullDay')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-travelers" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">{t('travelers')}</label>
                  <select
                    id="contact-travelers"
                    aria-label={t('travelers')}
                    value={formData.travelers}
                    onChange={(e) => setFormData({ ...formData, travelers: e.target.value })}
                    suppressHydrationWarning
                    className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 cursor-pointer"
                  >
                    <option value="1 Traveler">{t('opt1')}</option>
                    <option value="2 Travelers">{t('opt2')}</option>
                    <option value="3-5 Travelers">{t('opt35')}</option>
                    <option value="6+ Travelers">{t('opt6plus')}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  {t('message')}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  placeholder="Tell us about dates, interests, preferences..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  suppressHydrationWarning
                  className="w-full bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-900 dark:text-white focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-600 hover:from-emerald-600 hover:to-teal-500 text-white font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-emerald-900/30 transition-all duration-300 hover:scale-[1.02] active:scale-95 group disabled:opacity-50 cursor-pointer border-none"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>{t('sending')}</span>
                  </span>
                ) : (
                  <>
                    <Send className="w-4 h-4 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
                    <span>{t('send')}</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
      <div className="mt-8 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-5 py-4 text-sm leading-relaxed text-zinc-700 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-zinc-300">
        <span className="font-bold text-emerald-700 dark:text-emerald-400">✓ </span>
        {cc.bilingualNotice}
      </div>
    </section>
  );
}
