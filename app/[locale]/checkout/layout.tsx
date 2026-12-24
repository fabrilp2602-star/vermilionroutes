/**
 * Checkout layout — applies noindex to all checkout routes (/checkout/payment).
 * These pages are transactional, post-payment screens that must not appear in search results.
 * robots.ts already disallows all checkout paths but adding noindex here adds a second layer of protection.
 */
import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
