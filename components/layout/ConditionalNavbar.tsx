'use client';
import { usePathname } from 'next/navigation';
import { NavbarWithReservations as Navbar } from './NavbarWithReservations';

export function ConditionalNavbar() {
  const pathname = usePathname();
  const isTourDetail = !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/tours\/[^/]+$/);
  const isDestinationDetail = !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/destinations\/[^/]+$/);
  const isDestinationsListing = !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/destinations\/?$/);
  const isAboutPage = !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/about\/?$/);
  const isEstudiosEcuador = !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/estudios-ecuador\/?$/);
  const isGalapagosHub = !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/(galapagos\/?|galapagos-activities\/[^/]+)$/);
  // No mostrar el navbar en las rutas internas (affiliates, admin, cpanel, operator, auth, checkout)
  if (
    pathname?.includes('/affiliates') || 
    pathname?.includes('/admin') || 
    pathname?.includes('/cpanel') || 
    pathname?.includes('/operator') || 
    pathname?.includes('/auth') ||
    pathname?.includes('/checkout')
  ) return null;

  // Las páginas con Hero Banner a pantalla completa (Home y Detalle de Tour)
  // inician en top: 0 detrás del navbar transparente; no requieren espaciador.
  const isFullBleedHero = 
    pathname === '/' || 
    !!pathname?.match(/^\/(en|es|fr|de|zh|it|pt|ja)\/?$/) ||
    isTourDetail ||
    isDestinationDetail ||
    isDestinationsListing ||
    isAboutPage ||
    isGalapagosHub ||
    isEstudiosEcuador;

  return (
    <>
      <Navbar />
      {/* Spacer so main content doesn't hide under fixed Navbar, except on full-bleed hero pages */}
      {!isFullBleedHero && <div className="h-20 sm:h-24 md:h-28 lg:h-[120px]" />}
      {/* En móvil la barra superior suma altura (desde sm ocupa el sitio de la antigua franja verde) */}
      {!isFullBleedHero && <div aria-hidden="true" className="h-10 sm:hidden" />}
    </>
  );
}
