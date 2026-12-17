import { LocalizedString } from '@/utils/i18nHelper';

export interface ItineraryDay {
  day: number;
  period?: string;
  title: LocalizedString;
  titleEs?: string;
  description: LocalizedString;
  descriptionEs?: string;
  highlights?: LocalizedString[];
  highlightsEs?: string[];
  meals?: LocalizedString;
  mealsEs?: string;
  accommodation?: LocalizedString;
  accommodationEs?: string;
  transportation?: LocalizedString;
  activity?: LocalizedString;
  includedVisits?: LocalizedString;
  altitude?: LocalizedString;
  image?: string;
  images?: string[];
}

export interface Tour {
  id: string;
  code?: string;
  title: LocalizedString;
  titleEs?: string;
  destination: string;
  duration: LocalizedString;
  durationEs?: string;
  durationDays?: number;
  price: number;
  price3Star?: number;
  price4Star?: number;
  // PDF: si existe, se dibuja una unica tarjeta de tarifa con esta etiqueta, en lugar de las de hotel 3 y 4 estrellas.
  pdfPriceLabel?: LocalizedString;
  priceFromUSD?: number;
  imageUrl: string;
  desktopImage?: string;
  mobileImage?: string;
  mainImage?: string;
  rating: number;
  reviewsCount?: number;
  category?: LocalizedString;
  categoryEs?: string;
  highlights?: LocalizedString[];
  highlightsEs?: string[];
  isPopular?: boolean;
  isUpcoming?: boolean;
  description?: LocalizedString;
  descriptionEs?: string;
  shortDescription?: LocalizedString;
  shortDescriptionEs?: string;
  gallery?: string[];
  itinerary?: ItineraryDay[];
  itineraryEs?: ItineraryDay[];
  inclusions?: LocalizedString[];
  inclusionsEs?: string[];
  exclusions?: LocalizedString[];
  exclusionsEs?: string[];
  groupPrice?: number;
  pdfUrl?: string;
  availabilityInfo?: string;
  optionalTours?: { title: string; price: number; description: string }[];
}

export interface Destination {
  id: string;
  name: LocalizedString;
  subtitle: LocalizedString;
  description: LocalizedString;
  imageUrl: string;
  toursCount: number;
  slug: string;
}

export interface SlideData {
  place: LocalizedString | string;
  title: LocalizedString | string;
  title2: LocalizedString | string;
  description: LocalizedString | string;
  image: string;
  desktopImage?: string;
  mobileImage?: string;
  isWelcome?: boolean;
  waterEffect?: boolean;
}

export interface Review {
  id: string;
  author: string;
  location?: string;
  avatarUrl?: string;
  rating: number;
  date: string;
  tourTitle?: string;
  title?: string;
  comment: string;
  verifiedTripAdvisor?: boolean;
  tourId?: string;

  reviewUrl?: string;
  profileUrl?: string;
  photoCount?: number;
}

export interface BookingRequest {
  id?: string;
  refCode?: string;
  tourId: string;
  tourTitle: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  travelDates?: string;
  guestsCount?: string;
  destination?: string;
  message?: string;
  amountPaid?: number;
  paymentMethod?: 'card' | 'bank_wire' | 'paypal' | 'payoneer_wire';
  paymentStatus?: 'paid' | 'payment_verified' | 'confirmed' | 'pending_verification' | 'pending_payment';
  transferRef?: string;
  paymentProcessor?: 'stripe' | 'paypal' | 'bank_wire' | 'payoneer';
  paymentProcessorOrderId?: string;
  paymentProcessorCaptureId?: string;
  paymentProcessorTransactionId?: string;
  paymentVerificationStatus?: 'unverified' | 'verified';
  paymentVerifiedAt?: string;
  paymentVerifiedBy?: string;
  affiliateCode?: string;
  discountApplied?: boolean;
  receiptUrl?: string;
  status: 'pending' | 'contacted' | 'confirmed' | 'cancelled';
  createdAt: string;
  // CRM unified fields
  bookingCode?: string;
  totalAmount?: number;
  paidAmount?: number;
  travelStartDate?: string;
  travelEndDate?: string;
  passengersCount?: number;
  sriInvoice?: {
    requested: boolean;
    ruc?: string;
    razonSocial?: string;
    direccionFiscal?: string;
  };
  locale?: string;
  /** Opt-in comercial separado del consentimiento técnico de cookies. */
  marketingConsent?: boolean;
  marketingConsentAt?: string;
  marketingConsentSource?: string;
  /** Clasificación comercial; B2B identifica una consulta de alianza, no una reserva. */
  leadType?: 'b2c' | 'b2b' | 'ambassador';
  company?: string;
  jobTitle?: string;
  country?: string;
  website?: string;
  markets?: string;
  estimatedVolume?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  gclid?: string;
}


export type DestinationInfo = Destination;
export type SiteSettings = Record<string, any>;
