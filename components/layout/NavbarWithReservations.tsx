'use client';

import { stayLabels } from '@/data/stays';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/Button';
import dynamic from 'next/dynamic';
import {
  Menu,
  X,
  Phone,
  ChevronDown,
  ChevronRight,
  Globe,
  ArrowRight,
  Sun,
  Moon,
  BookOpen,
  Home,
  MapPin,
  Compass,
  Newspaper,
  Info,
  MessageCircle,
  Sparkles
} from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import Image from 'next/image';
import { getLocalizedText } from '@/utils/i18nHelper';
import { useCurrency, CURRENCIES, CurrencyCode } from '@/context/CurrencyContext';
import { PromoBanner } from '@/components/promotions/PromoBanner';
import { useActivePromotion } from '@/hooks/useActivePromotion';
import { openPlanTrip } from '@/data/planTrip';
import { OPEN_RESERVATIONS_EVENT } from '@/data/mobileTabBar';

// Dynamic imports
const AffiliateClubModal = dynamic(
  () => import('@/components/auth/AffiliateClubModal').then((m) => m.AffiliateClubModal),
  { ssr: false }
);

const ReservationDropdown = dynamic(
  () => import('@/components/reservations/ReservationDropdown').then((m) => m.ReservationDropdown),
  { ssr: false }
);

export function NavbarWithReservations({ solid = false }: { solid?: boolean } = {}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const activePromo = useActivePromotion();
  const [expandedPlaces, setExpandedPlaces] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [destinationsOpen, setDestinationsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [clubModalOpen, setClubModalOpen] = useState(false);
  const [reservationModalOpen, setReservationModalOpen] = useState(false);
  const { currency, setCurrency } = useCurrency();
  const tA11y = useTranslations('a11y');
  const { settings } = useSettings();
  const locale = useLocale();
  const t = useTranslations('contact');
  const tNav = useTranslations('nav');
  const tPlan = useTranslations('planTrip');
  const tRoot = useTranslations();
  const pathname = usePathname();
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [showGTranslate, setShowGTranslate] = useState(false);
  const { theme, setTheme } = useTheme();

  const LOCALES = [
    { code: 'en', label: 'English', flagUrl: '/flags/us.svg' },
    { code: 'es', label: 'Español', flagUrl: '/flags/es.svg' },
    { code: 'fr', label: 'Français', flagUrl: '/flags/fr.svg' },
    { code: 'de', label: 'Deutsch', flagUrl: '/flags/de.svg' },
    { code: 'zh', label: '中文', flagUrl: '/flags/cn.svg' },
    { code: 'it', label: 'Italiano', flagUrl: '/flags/it.svg' },
    { code: 'pt', label: 'Português', flagUrl: '/flags/pt.svg' },
    { code: 'ja', label: '日本語', flagUrl: '/flags/jp.svg' },
  ];

  const currentLocaleObj = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  const changeLanguage = (newLocale: string) => {
    setLangOpen(false);
    if (newLocale === 'other') {
      setShowGTranslate(true);
      return;
    }
    const pathWithoutLocale = pathname.replace(new RegExp(`^/${locale}`), '') || '/';
    router.push(`/${newLocale}${pathWithoutLocale}`);
  };

  const isSubNavRoute = Boolean((pathname?.includes('/tours/') && !pathname?.endsWith('/tours')) || pathname?.includes('/booking'));
  const [isSubNavScrolled, setIsSubNavScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      setIsSubNavScrolled(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    // Botón "Reservas" de la barra inferior (móvil): abre el menú con "Mis reservas" desplegado.
    const handleOpenReservations = () => {
      setMobileMenuOpen(true);
      setReservationModalOpen(true);
    };
    window.addEventListener(OPEN_RESERVATIONS_EVENT, handleOpenReservations);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener(OPEN_RESERVATIONS_EVENT, handleOpenReservations);
    };
  }, []);

  const navLinks = [
    { name: tNav('home'), href: `/${locale}`, icon: Home },
    {
      name: tNav('destinations'),
      href: `/${locale}/destinations`,
      hasDropdown: true,
      icon: MapPin,
      subItems: [
        { name: tNav('galapagos'), href: `/${locale}/galapagos`, desc: 'Premium Cruises & Island Hopping' },
        { name: tNav('galapagosActivities'), href: `/${locale}/galapagos-activities`, desc: 'Snorkel, diving, kayak, hikes & wildlife' },
        { name: tNav('ecuador'), href: `/${locale}#ecuador`, desc: 'Avenue of Volcanoes & Amazon' },
        { name: tNav('fullday'), href: `/${locale}#fullday`, desc: 'Galapagos & Mainland 1-Day Tours' },
      ],
    },
    { name: tNav('tours'), href: `/${locale}/tours`, icon: Compass },
    {
      name: {
        zh: '博客',
        ja: 'ブログ',
        en: 'Blog',
        es: 'Blog',
        fr: 'Blog',
        de: 'Blog',
        it: 'Blog',
        pt: 'Blog',
      }[locale] || 'Blog',
      href: `/${locale}/blog`,
      icon: Newspaper,
    },
    { name: tNav('about'), href: `/${locale}/about`, icon: Info },
  ];

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>, href: string, isAnchorToHome?: boolean) => {
    if (href.includes('#')) {
      const hash = href.split('#')[1];

      const destFilterMap: Record<string, string> = {
        galapagos: 'Galapagos',
        ecuador: 'Ecuador',
        fullday: 'FullDay',
        'full-day': 'FullDay',
        combined: 'Combined'
      };

      if (destFilterMap[hash.toLowerCase()]) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('selectDestinationFilter', { detail: destFilterMap[hash.toLowerCase()] }));
        const toursEl = document.getElementById('tours');
        if (toursEl) {
          toursEl.scrollIntoView({ behavior: 'smooth' });
        }
        setMobileMenuOpen(false);
        setDestinationsOpen(false);
        return;
      }

      if (hash === 'contact' && isAnchorToHome && !pathname.startsWith(`/${locale}`)) {
        e.preventDefault();
        router.push(`/${locale}#contact`);
        setMobileMenuOpen(false);
        setDestinationsOpen(false);
        return;
      }

      const el = document.getElementById(hash) || (hash === 'about' ? document.getElementById('experience') : null) || (hash === 'experience' ? document.getElementById('about') : null);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth' });
        setMobileMenuOpen(false);
        setDestinationsOpen(false);
        return;
      }

      if (hash === 'contact' && isAnchorToHome) {
        e.preventDefault();
        router.push(`/${locale}#contact`);
        setMobileMenuOpen(false);
        setDestinationsOpen(false);
        return;
      }
    }
    setMobileMenuOpen(false);
    setDestinationsOpen(false);
  };

  return (
    <div className="fixed top-0 left-0 w-full z-50 flex flex-col">
      {/* Barra superior única: teléfono fijo + marquesina (sustituye a la franja verde de contacto) */}
      <PromoBanner promo={activePromo} collapsed={isScrolled || mobileMenuOpen} />
      {/* Main Header */}
      <header
        className={`transition-all duration-300 border-b ${
          isSubNavRoute && isSubNavScrolled
            ? 'pt-0 border-none bg-transparent shadow-none'
            : solid || isScrolled || mobileMenuOpen
            ? 'pt-2 sm:pt-2.5 shadow-md bg-white/80 dark:bg-black/80 backdrop-blur-xl border-zinc-200/80 dark:border-white/10'
            : 'pt-2.5 sm:pt-3 bg-transparent border-transparent shadow-none backdrop-blur-none'
        }`}
      >
        <div
          className={`max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 flex items-center justify-between transition-all duration-300 ${
            isSubNavRoute && isSubNavScrolled
              ? 'max-h-0 opacity-0 py-0 overflow-hidden pointer-events-none -translate-y-2'
              : 'pb-2 sm:pb-1.5 opacity-100 translate-y-0'
          }`}
        >
          {/* Logo */}
          <Link href={`/${locale}`} aria-label="Vermilion Routes Inicio" className="flex items-center gap-3 relative z-10 group notranslate">
            <div className="relative w-[165px] h-[40px] sm:w-[180px] sm:h-[45px] md:w-[220px] md:h-[55px] shrink-0">
              <div className="w-full h-full absolute inset-0">
                <Image quality={100}
                  src="/logo_inicio.webp"
                  alt="Vermilion Routes"
                  width={220}
                  height={55}
                  className="w-auto h-full object-contain transition-transform group-hover:scale-105"
                  priority
                />
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 font-sans">
            {navLinks.map((link) => {
              const isActive = (pathname === link.href) || (link.href !== `/${locale}` && pathname.startsWith(link.href));
              if (link.hasDropdown) {
                return (
                  <div
                    key={link.name}
                    className="relative"
                    onMouseEnter={() => setDestinationsOpen(true)}
                    onMouseLeave={() => setDestinationsOpen(false)}
                  >
                    <a
                      href={link.href}
                      onClick={(e) => handleAnchorClick(e, link.href)}
                      className={`flex items-center gap-1 px-3 py-2 text-[11px] uppercase tracking-widest font-bold rounded-xl transition-colors ${
                        isActive 
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                          : 'text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
                      }`}
                    >
                      {link.name}
                      <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${destinationsOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                    </a>
                    {destinationsOpen && (
                      <div className="absolute top-full left-0 w-80 pt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-2xl p-2.5 shadow-2xl border border-zinc-200/80 dark:border-white/10 ring-1 ring-black/5">
                          {link.subItems?.map((sub) => (
                            <a
                              key={sub.name}
                              href={sub.href}
                              onClick={(e) => handleAnchorClick(e, sub.href)}
                              className="flex flex-col gap-0.5 p-3 rounded-xl hover:bg-emerald-50/80 dark:hover:bg-emerald-950/40 text-zinc-800 dark:text-zinc-200 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors group"
                            >
                              <span className="text-sm font-semibold flex items-center justify-between">
                                {sub.name}
                                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all text-emerald-600" />
                              </span>
                              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
                                {sub.desc}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleAnchorClick(e, link.href, (link as any).isAnchorToHome)}
                  className={`px-3 py-2 text-[11px] uppercase tracking-widest font-bold rounded-xl transition-colors ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </nav>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            {mounted && (
              <div className="flex items-center gap-3 animate-in fade-in duration-700">
                {/* MIS RESERVAS Button */}
                <div className="relative">
                  <button
                    onClick={() => setReservationModalOpen((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-widest font-bold rounded-xl transition-colors ${
                      reservationModalOpen
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'text-zinc-800 dark:text-zinc-200 hover:text-emerald-600 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/50'
                    }`}
                  >
                    <BookOpen className="w-4 h-4" />
                    {tRoot('myReservations') || 'Mis Reservas'}
                  </button>
                  <ReservationDropdown
                    isOpen={reservationModalOpen}
                    onClose={() => setReservationModalOpen(false)}
                    onReservationFound={(reservation) => {
                      router.push(`/${locale}/tours/${reservation.tourId}?reservation=${reservation.reservationNumber}`);
                    }}
                  />
                  {reservationModalOpen && (
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setReservationModalOpen(false)}
                    />
                  )}
                </div>

                {/* Botón principal "Planifica tu viaje" a la DERECHA */}
                <button
                  type="button"
                  onClick={() => openPlanTrip()}
                  data-lead-placement="header_plan_trip"
                  className="group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-red-600 to-red-500 px-4 py-2 text-[11px] font-extrabold uppercase tracking-widest text-white shadow-lg shadow-red-900/30 ring-1 ring-white/20 transition-all hover:scale-[1.03] hover:from-red-500 hover:to-red-400 active:scale-95 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 transition-transform group-hover:rotate-12" />
                  <span>{tPlan('cta')}</span>
                </button>

                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  suppressHydrationWarning
                  className="p-2 text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 bg-white/70 dark:bg-black/60 backdrop-blur-md border border-zinc-200/70 dark:border-white/10 hover:bg-white dark:hover:bg-zinc-900 rounded-xl cursor-pointer transition-colors shadow-xs"
                  aria-label={tA11y('toggleTheme')}
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>

                <div className="relative">
                  <button
                    suppressHydrationWarning
                    onClick={() => { setLangOpen(!langOpen); if (langOpen) setShowGTranslate(false); }}
                    aria-label={tA11y('changeLanguage')}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-semibold bg-white/70 dark:bg-black/60 backdrop-blur-md text-zinc-800 dark:text-zinc-200 border border-zinc-200/70 dark:border-white/10 hover:bg-white dark:hover:bg-zinc-900 rounded-xl cursor-pointer transition-colors shadow-xs"
                  >
                    <img
                      src={currentLocaleObj.flagUrl}
                      alt={currentLocaleObj.label}
                      width={16}
                      height={12}
                      className="w-4 h-3 object-cover rounded-xs shadow-xs"
                    />
                    <span className="font-bold uppercase tracking-wider">{locale}</span>
                    <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${langOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                  </button>
                  <div className={`absolute top-full right-0 pt-2 w-52 z-50 notranslate ${langOpen ? 'block' : 'hidden'}`}>
                    <div className="bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-2xl p-2 shadow-2xl border border-zinc-200/80 dark:border-white/10 max-h-[70vh] overflow-y-auto">
                      <div className="flex flex-col gap-1">
                        {LOCALES.map((l) => {
                          const targetHref = `/${l.code}${pathname.replace(new RegExp(`^/${locale}`), '') || ''}`;
                          return (
                            <a
                              key={l.code}
                              href={targetHref}
                              onClick={(e) => {
                                e.preventDefault();
                                changeLanguage(l.code);
                              }}
                              className={`flex items-center gap-3 text-sm text-left px-3 py-2.5 rounded-lg font-medium transition-colors ${locale === l.code
                                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                }`}
                            >
                              <img src={l.flagUrl} alt={l.label} width={20} height={15} className="w-5 h-auto rounded-[2px] shadow-sm" />
                              <span>{l.label}</span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {langOpen && (
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => { setLangOpen(false); setShowGTranslate(false); }}
                  />
                )}
              </div>
            )}
          </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            {mounted && (
              <div className="flex items-center gap-2 animate-in fade-in duration-700">
                <button
                  onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  suppressHydrationWarning
                  className="p-2 text-zinc-700 dark:text-zinc-200 hover:text-emerald-600 bg-white/70 dark:bg-black/60 backdrop-blur-md border border-zinc-200/70 dark:border-white/10 hover:bg-white dark:hover:bg-zinc-900 rounded-xl cursor-pointer transition-colors shadow-xs"
                  aria-label={tA11y('toggleTheme')}
                >
                  {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>

                <div className="relative">
                  <button
                    onClick={() => { setLangOpen(!langOpen); if (langOpen) setShowGTranslate(false); }}
                    suppressHydrationWarning
                    aria-label={tA11y('changeLanguage')}
                    aria-expanded={langOpen}
                    className="flex items-center gap-1.5 p-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 bg-white/70 dark:bg-black/60 backdrop-blur-md border border-zinc-200/70 dark:border-white/10 hover:bg-white dark:hover:bg-zinc-900 rounded-xl cursor-pointer transition-colors shadow-xs"
                  >
                    <img
                      src={currentLocaleObj.flagUrl}
                      alt={currentLocaleObj.label}
                      width={16}
                      height={12}
                      className="w-4 h-3 object-cover rounded-xs shadow-xs"
                    />
                    <ChevronDown className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${langOpen ? 'rotate-180 text-emerald-600' : ''}`} />
                  </button>
                  <div className={`absolute top-full right-0 pt-2 w-52 z-50 notranslate ${langOpen ? 'block' : 'hidden'}`}>
                    <div className="bg-white/90 dark:bg-black/90 backdrop-blur-xl rounded-2xl p-2 shadow-2xl border border-zinc-200/80 dark:border-white/10 max-h-[70vh] overflow-y-auto">
                      <div className="flex flex-col gap-1">
                        {LOCALES.map((l) => {
                          const targetHref = `/${l.code}${pathname.replace(new RegExp(`^/${locale}`), '') || ''}`;
                          return (
                            <a
                              key={l.code}
                              href={targetHref}
                              onClick={(e) => {
                                e.preventDefault();
                                changeLanguage(l.code);
                              }}
                              className={`flex items-center gap-3 text-sm text-left px-3 py-2.5 rounded-lg font-medium transition-colors ${locale === l.code
                                ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                                : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                                }`}
                            >
                              <img src={l.flagUrl} alt={l.label} width={20} height={15} className="w-5 h-auto rounded-[2px] shadow-sm" />
                              <span>{l.label}</span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <button
              suppressHydrationWarning
              aria-expanded={mobileMenuOpen} aria-controls="mobile-navigation" onClick={() => { setExpandedPlaces(false); setMobileMenuOpen(!mobileMenuOpen); }}
              className="p-2 rounded-xl text-zinc-700 dark:text-zinc-200 bg-white/70 dark:bg-black/60 backdrop-blur-md hover:bg-white dark:hover:bg-zinc-900 border border-zinc-200/70 dark:border-white/10 cursor-pointer shadow-xs transition-colors"
              aria-label={tA11y('toggleMenu')}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="md:hidden overscroll-contain pb-[env(safe-area-inset-bottom)] border-b border-zinc-200/80 dark:border-white/10 bg-white dark:bg-zinc-950 shadow-2xl max-h-[calc(100dvh-5rem)] overflow-y-auto">
            <div className="px-4 py-4 space-y-2">
              {/* Navigation */}
              <nav className="divide-y divide-zinc-200 dark:divide-white/10 mb-4">
                {navLinks.map((link) => {
                  const isActive = (pathname === link.href) || (link.href !== `/${locale}` && pathname.startsWith(link.href));
                  const Icon = (link as any).icon;
                  return (
                    <div key={link.name} className="grid grid-cols-[1fr_auto] items-center">
                      <a
                        href={link.href}
                        onClick={(e) => handleAnchorClick(e, link.href, (link as any).isAnchorToHome)}
                        className={`flex items-center gap-3 px-3 min-h-12 rounded-xl text-sm font-semibold transition-colors ${
                          isActive
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900'
                        }`}
                      >
                        {Icon && <Icon className="w-5 h-5 flex-shrink-0 text-emerald-700 dark:text-emerald-400" />}
                        <span className="flex-1">{link.name}</span>
                        
                      </a>
                      {link.subItems && <button type="button" className="grid size-11 place-items-center rounded-full bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" aria-label={link.name} aria-expanded={expandedPlaces} onClick={() => setExpandedPlaces(v => !v)}><ChevronRight className={expandedPlaces ? "size-4 rotate-90" : "size-4"} /></button>}
                      {link.subItems && expandedPlaces && (
                        <div className="col-span-2 ml-5 pl-3 border-l border-zinc-100 dark:border-zinc-800 flex flex-col gap-0.5 mt-0.5 mb-1">
                          {link.subItems.map((sub) => (
                            <a
                              key={sub.name}
                              href={sub.href}
                              onClick={(e) => handleAnchorClick(e, sub.href)}
                              className="block px-3 py-2 rounded-lg text-sm font-medium text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
                            >
                              {sub.name}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              <Link href={`/${locale}/hoteles-y-cruceros`} onClick={() => setMobileMenuOpen(false)} className="flex min-h-12 items-center gap-3 px-3 text-sm font-semibold text-zinc-800 dark:text-zinc-100"><MapPin className="size-5 text-emerald-700 dark:text-emerald-400" />{(stayLabels[locale] ?? stayLabels.en)[0]}</Link>
              </nav>

              {/* Botones después del menú principal */}
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); openPlanTrip(); }}
                data-lead-placement="mobile_menu_plan_trip"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-3 text-sm font-extrabold uppercase tracking-wider text-white shadow-lg"
              >
                <Sparkles className="w-5 h-5" />
                {tPlan('cta')}
              </button>
              <Link
                href={`/${locale}/estudios-ecuador`}
                onClick={() => { setMobileMenuOpen(false); setDestinationsOpen(false); }}
                className="w-full flex items-center gap-3 rounded-xl border border-amber-300/30 bg-amber-50/70 px-4 py-3 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-300/20 dark:bg-amber-950/30 dark:text-amber-200 dark:hover:bg-amber-950/50"
              >
                <BookOpen className="w-5 h-5 flex-shrink-0" />
                <span className="flex-1">{tNav('studyPrograms')}</span>
                <ChevronRight className="w-4 h-4 opacity-60" />
              </Link>
              {/* Mis Reservas — expands inline, no popup */}
              <div className="rounded-xl overflow-hidden bg-emerald-50 dark:bg-emerald-900/20">
                <button
                  onClick={() => setReservationModalOpen((v) => !v)}
                  aria-haspopup="true"
                  aria-expanded={reservationModalOpen}
                  aria-label={tRoot('myReservations') || 'Mis Reservas'}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors"
                >
                  <BookOpen className="w-5 h-5 flex-shrink-0" />
                  <span className="flex-1 text-left">{tRoot('myReservations') || 'Mis Reservas'}</span>
                  <ChevronDown className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${reservationModalOpen ? 'rotate-180' : ''}`} />
                </button>
                {reservationModalOpen && (
                  <div className="px-4 pb-4">
                    <ReservationDropdown
                      isOpen={reservationModalOpen}
                      onClose={() => setReservationModalOpen(false)}
                      variant="inline"
                      onReservationFound={(reservation) => {
                        setMobileMenuOpen(false);
                        setReservationModalOpen(false);
                        router.push(`/${locale}/tours/${reservation.tourId}?reservation=${reservation.reservationNumber}`);
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Footer: contact */}
            <a
              href="tel:+593960039156"
              className="flex items-center gap-3 px-5 py-4 border-t border-zinc-100 dark:border-zinc-800 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
            >
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span>+593 96 003 9156</span>
            </a>
          </div>
        )}
        <div id="tour-subnav-portal"></div>
      </header>

      {/* Modals */}
      {clubModalOpen && (
        <AffiliateClubModal
          isOpen={clubModalOpen}
          onClose={() => setClubModalOpen(false)}
        />
      )}
    </div>
  );
}
