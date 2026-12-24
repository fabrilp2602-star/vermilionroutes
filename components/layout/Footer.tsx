'use client';

import Image from 'next/image';
import { Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { EC_OFFICE_PHONE, EC_WHATSAPP_BACKUP_PHONE, EC_WHATSAPP_PHONE, MINTUR_REGISTRY, US_CONCIERGE_PHONE } from '@/data/bookingTerms';
import { getStoredUserProfile } from '@/lib/userProfile';
import { ManageCookiesButton } from '@/components/privacy/ManageCookiesButton';

type FooterCopy = { explore: string; about: string; work: string; contact: string; newsletter: string; subscribe: string; newsletterConsent: string; newsletterSent: string; newsletterError: string; privacy: string; terms: string; cookies: string; cancellation: string; affiliates: string };

const COPY: Record<string, FooterCopy> = {
  es: { explore: 'Explora Ecuador', about: 'Sobre Vermilion', work: 'Trabaja con nosotros', contact: 'Contacto', newsletter: 'Recibe novedades de viaje', subscribe: 'Suscribirme', newsletterConsent: 'Te enviaremos un enlace para confirmar tu suscripción. Puedes darte de baja cuando quieras.', newsletterSent: 'Revisa tu correo para confirmar la suscripción.', newsletterError: 'No pudimos registrar tu correo. Inténtalo de nuevo.', privacy: 'Privacidad', terms: 'Términos', cookies: 'Cookies', cancellation: 'Cancelaciones y reembolsos', affiliates: 'Condiciones de embajadores' },
  en: { explore: 'Explore Ecuador', about: 'About Vermilion', work: 'Work with us', contact: 'Contact', newsletter: 'Travel updates', subscribe: 'Subscribe', newsletterConsent: 'We will send you a link to confirm your subscription. You can unsubscribe at any time.', newsletterSent: 'Check your inbox to confirm your subscription.', newsletterError: 'We could not save your email. Please try again.', privacy: 'Privacy', terms: 'Terms', cookies: 'Cookies', cancellation: 'Cancellations and refunds', affiliates: 'Ambassador terms' },
  fr: { explore: 'Explorer l’Équateur', about: 'À propos de Vermilion', work: 'Travaillez avec nous', contact: 'Contact', newsletter: 'Actualités voyage', subscribe: 'S’abonner', newsletterConsent: 'Nous vous enverrons un lien pour confirmer votre abonnement. Vous pouvez vous désabonner à tout moment.', newsletterSent: 'Consultez votre boîte mail pour confirmer l’abonnement.', newsletterError: 'Nous n’avons pas pu enregistrer votre adresse. Réessayez.', privacy: 'Confidentialité', terms: 'Conditions', cookies: 'Cookies', cancellation: 'Annulations et remboursements', affiliates: 'Conditions ambassadeurs' },
  de: { explore: 'Ecuador entdecken', about: 'Über Vermilion', work: 'Mit uns arbeiten', contact: 'Kontakt', newsletter: 'Reise-Updates', subscribe: 'Abonnieren', newsletterConsent: 'Wir senden dir einen Link zur Bestätigung deines Abonnements. Du kannst dich jederzeit abmelden.', newsletterSent: 'Bitte bestätige dein Abonnement über den Link in deiner E-Mail.', newsletterError: 'Deine E-Mail-Adresse konnte nicht gespeichert werden. Bitte versuche es erneut.', privacy: 'Datenschutz', terms: 'Bedingungen', cookies: 'Cookies', cancellation: 'Stornierungen und Erstattungen', affiliates: 'Botschafter-Bedingungen' },
  it: { explore: 'Esplora l’Ecuador', about: 'Vermilion', work: 'Collabora con noi', contact: 'Contatti', newsletter: 'Novità di viaggio', subscribe: 'Iscriviti', newsletterConsent: 'Ti invieremo un link per confermare l’iscrizione. Puoi annullarla in qualsiasi momento.', newsletterSent: 'Controlla la tua email per confermare l’iscrizione.', newsletterError: 'Non siamo riusciti a registrare la tua email. Riprova.', privacy: 'Privacy', terms: 'Termini', cookies: 'Cookie', cancellation: 'Cancellazioni e rimborsi', affiliates: 'Termini ambasciatori' },
  pt: { explore: 'Explore o Equador', about: 'Sobre a Vermilion', work: 'Trabalhe conosco', contact: 'Contato', newsletter: 'Novidades de viagem', subscribe: 'Inscrever-se', newsletterConsent: 'Enviaremos um link para confirmar sua inscrição. Você pode cancelá-la a qualquer momento.', newsletterSent: 'Verifique seu e-mail para confirmar a inscrição.', newsletterError: 'Não conseguimos registrar seu e-mail. Tente novamente.', privacy: 'Privacidade', terms: 'Termos', cookies: 'Cookies', cancellation: 'Cancelamentos e reembolsos', affiliates: 'Termos de embaixadores' },
  ja: { explore: 'エクアドルを探す', about: 'Vermilionについて', work: '提携について', contact: 'お問い合わせ', newsletter: '旅行ニュース', subscribe: '購読する', newsletterConsent: '購読を確認するためのリンクをお送りします。いつでも配信停止できます。', newsletterSent: 'メールを確認して購読を完了してください。', newsletterError: 'メールアドレスを登録できませんでした。もう一度お試しください。', privacy: 'プライバシー', terms: '利用規約', cookies: 'Cookie', cancellation: 'キャンセルと返金', affiliates: 'アンバサダー規約' },
  zh: { explore: '探索厄瓜多尔', about: '关于 Vermilion', work: '与我们合作', contact: '联系我们', newsletter: '旅行资讯', subscribe: '订阅', newsletterConsent: '我们会发送确认链接以完成订阅。您可以随时退订。', newsletterSent: '请查收邮件并确认订阅。', newsletterError: '无法保存您的邮箱，请重试。', privacy: '隐私政策', terms: '服务条款', cookies: 'Cookie', cancellation: '取消与退款', affiliates: '大使条款' },
};

type NewsletterStatus = 'idle' | 'sending' | 'sent' | 'error';

function FooterColumn({ title, links }: { title: string; links: Array<{ label: string; href: string }> }) {
  return <div><h2 className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">{title}</h2><ul className="mt-3 space-y-2 text-sm text-emerald-50/80">{links.map((link) => <li key={`${link.href}-${link.label}`}><a className="transition hover:text-white" href={link.href}>{link.label}</a></li>)}</ul></div>;
}

export function Footer() {
  const locale = useLocale();
  const t = useTranslations('legalPage');
  const copy = COPY[locale] || COPY.en;
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<NewsletterStatus>('idle');
  useEffect(() => { setEmail(getStoredUserProfile().email || ''); }, []);
  const prefix = `/${locale}`;
  // Estas son las dos páginas indexables disponibles: el resto de idiomas
  // se dirige a la versión inglesa en vez de recibir una ruta 404.
  const travelTradeHref = locale === 'es' ? '/es/alianzas-comerciales' : '/en/travel-trade';
  const localized = (es: string, en: string) => locale === 'es' ? es : en;

  // Misma ruta que el blog: el servidor guarda la suscripción pendiente y envía el enlace de confirmación.
  const submitNewsletter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const clean = email.trim();
    if (!clean || status === 'sending') return;
    setStatus('sending');
    try {
      const res = await fetch('/api/leads/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
      });
      setStatus(res.ok ? 'sent' : 'error');
    } catch {
      setStatus('error');
    }
  };
  const statusText = status === 'sent' ? copy.newsletterSent : status === 'error' ? copy.newsletterError : '';

  return <footer id="site-footer" className="border-t border-emerald-950 bg-[#02120c] text-zinc-100"><div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10">
    <div className="grid gap-10 lg:grid-cols-4">
      <div className="space-y-4"><a href={prefix} className="inline-block" aria-label="Vermilion Routes home"><Image src="/logo_blanco.webp" alt="Vermilion Routes" width={210} height={54} className="h-auto w-[190px]" /></a><p className="max-w-xs text-sm leading-6 text-zinc-300 lg:hidden">{localized('Viajes privados y a medida por Ecuador y Galápagos, diseñados por especialistas locales.', 'Private, tailor-made journeys across Ecuador and the Galapagos, designed by local specialists.')}</p><div className="space-y-2 text-sm text-zinc-300"><a className="flex items-center gap-2 hover:text-white" href={`https://wa.me/${EC_WHATSAPP_PHONE.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 text-emerald-400" />WhatsApp Ecuador: {EC_WHATSAPP_PHONE}</a><a className="flex items-center gap-2 hover:text-white" href={`https://wa.me/${EC_WHATSAPP_BACKUP_PHONE.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-4 w-4 text-emerald-400" />WhatsApp 2: {EC_WHATSAPP_BACKUP_PHONE}</a><a className="flex items-center gap-2 hover:text-white" href={`tel:${EC_OFFICE_PHONE.replace(/[^0-9+]/g, '')}`}><Phone className="h-4 w-4 text-emerald-400" />Ecuador: {EC_OFFICE_PHONE}</a><a className="flex items-center gap-2 hover:text-white" href={`tel:${US_CONCIERGE_PHONE.replace(/[^0-9+]/g, '')}`}><Phone className="h-4 w-4 text-emerald-400" />USA: {US_CONCIERGE_PHONE}</a><a className="flex items-center gap-2 hover:text-white" href="mailto:info@vermilionroutes.com"><Mail className="h-4 w-4 text-emerald-400" />info@vermilionroutes.com</a></div></div>
      <FooterColumn title={copy.explore} links={[{ label: 'Galápagos', href: `${prefix}/tours#galapagos` }, { label: localized('Ecuador continental', 'Mainland Ecuador'), href: `${prefix}/tours#continental` }, { label: 'Ecuador + Galápagos', href: `${prefix}/tours#combined` }, { label: 'Full Day', href: `${prefix}/tours#diarios` }, { label: localized('Amazonía', 'Amazon'), href: `${prefix}/tours#continental` }, { label: localized('Andes y volcanes', 'Andes & Volcanoes'), href: `${prefix}/tours#continental` }]} />
      <FooterColumn title={copy.about} links={[{ label: localized('Nosotros', 'About us'), href: `${prefix}/about` }, { label: 'Blog', href: `${prefix}/blog` }, { label: localized('Guías de viaje', 'Travel guides'), href: `${prefix}/blog` }, { label: localized('Viaje responsable', 'Responsible travel'), href: `${prefix}/about` }, { label: copy.contact, href: `${prefix}#contact` }, { label: 'FAQs', href: `${prefix}#faq` }]} />
      <FooterColumn title={copy.work} links={[{ label: 'Travel Trade', href: travelTradeHref }, { label: 'Ecuador DMC', href: travelTradeHref }, { label: localized('Alianzas B2B', 'B2B partnerships'), href: travelTradeHref }, { label: localized('Programa de embajadores', 'Ambassador program'), href: `${prefix}/ambassadors` }]} />
    </div>
    <div className="mt-10 grid gap-4 border-t border-emerald-900/70 pt-5 text-xs text-zinc-300 lg:grid-cols-[1fr_auto] lg:items-end">
      <form onSubmit={submitNewsletter} className="max-w-sm">
        <label className="font-bold text-emerald-200" htmlFor="footer-email">{copy.newsletter}</label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input id="footer-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@email.com" className="min-w-0 flex-1 rounded-lg border border-emerald-800 bg-emerald-950/40 px-3 py-2 text-sm outline-none focus:border-emerald-400" />
          <button type="submit" disabled={status === 'sending'} className="flex w-full shrink-0 items-center justify-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 font-bold text-white hover:bg-emerald-500 disabled:opacity-60 sm:w-auto"><Send className="h-3.5 w-3.5" />{copy.subscribe}</button>
        </div>
        <p className="mt-2 leading-relaxed">{copy.newsletterConsent} <a href={`${prefix}/privacy-policy`} className="underline hover:text-white">{copy.privacy}</a></p>
        <p role="status" aria-live="polite" className="mt-1 min-h-4 font-semibold text-emerald-300">{statusText}</p>
      </form>
      <nav className="flex flex-wrap gap-x-4 gap-y-2 lg:justify-end" aria-label="Legal">
        <a href={`${prefix}/privacy-policy`} className="hover:text-white">{copy.privacy}</a>
        <a href={`${prefix}/terms`} className="hover:text-white">{copy.terms}</a>
        <a href={`${prefix}/cookies`} className="hover:text-white">{copy.cookies}</a>
        <a href={`${prefix}/cancellation`} className="hover:text-white">{copy.cancellation}</a>
        <a href={`${prefix}/ambassadors`} className="hover:text-white">{copy.affiliates}</a>
        <ManageCookiesButton label={t('manageCookies')} className="hover:text-white" />
      </nav>
      <p className="lg:col-span-2">{t('copyright', { year: new Date().getFullYear() })} · {t('ministry')}: {MINTUR_REGISTRY}</p>
    </div>
  </div></footer>;
}
