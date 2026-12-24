'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { auth, db } from '@/lib/firebase';
import { isWebInquiry } from '@/lib/crm/webInquiry';
import { collection, doc, getDocs, getDoc, setDoc, updateDoc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { authFetch } from '@/lib/authFetch';
import { maskId } from '@/lib/maskId';
import {
  SystemUser,
  CrmLead,
  LeadStatus,
  CrmBooking,
  RunSheetDay,
  PassengerProfile,
  UserRole,
  PakariAmenityItem,
  WhatsAppTemplate,
  GenealogyNode,
} from '@/types/crm';

// Default initial corporate users
const INITIAL_USERS: SystemUser[] = [
  {
    id: 'pablofgarciaf@gmail.com',
    email: 'pablofgarciaf@gmail.com',
    name: 'Pablo Fabricio García Flores',
    role: 'super',
    roles: ['super', 'admin', 'operator', 'editor'],
    authUid: 'DmwBje9JwvVJKbe5rr8ExCS823S2',
    phone: '',
    cedula: '',
    address: '',
    isActive: true,
    assignedLeadsCount: 4,
    assignedBookingsCount: 3,
    createdAt: '2026-08-31T00:00:00.000Z',
  },
  {
    id: 'info@vermilionroutes.com',
    email: 'info@vermilionroutes.com',
    name: 'Jairo Ludeña (Operaciones & Concierge)',
    role: 'admin',
    roles: ['admin', 'operator', 'concierge'],
    phone: '',
    address: '',
    isActive: true,
    assignedLeadsCount: 6,
    assignedBookingsCount: 5,
    createdAt: '2026-08-31T00:00:00.000Z',
  },
];

const INITIAL_LEADS: CrmLead[] = [];

const INITIAL_BOOKINGS: CrmBooking[] = [];

const INITIAL_WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: 'wa-1',
    lang: 'es',
    category: 'welcome',
    title: 'Bienvenida & Primer Contacto',
    body: '¡Hola {nombre}! ✨ Soy {concierge} de Vermilion Routes Ecuador. Hemos recibido tu solicitud para explorar {destino}. Estamos diseñando una propuesta exclusiva y a tu medida. ¿Tienes 5 minutos para una breve llamada o prefieres que te enviemos el itinerario en PDF por aquí?',
  },
  {
    id: 'wa-2',
    lang: 'es',
    category: 'quote',
    title: 'Envío de Cotización VIP',
    body: 'Estimado/a {nombre}, es un placer compartir contigo el diseño preliminar de tu expedición privada "{tour}". Incluye alojamientos boutique seleccionados, chofer privado y concierge en ruta. Puedes ver los detalles aquí: {link}. Quedo muy atento a cualquier ajuste.',
  },
  {
    id: 'wa-3',
    lang: 'en',
    category: 'welcome',
    title: 'Welcome & Initial Touch',
    body: 'Hello {nombre}! ✨ This is {concierge} with Vermilion Routes Ecuador. We received your private inquiry for {destino}. We are currently curating your bespoke itinerary. Would you prefer to review the proposal via PDF here or schedule a 10-minute discovery call?',
  },
  {
    id: 'wa-4',
    lang: 'de',
    category: 'welcome',
    title: 'Willkommen & Erstkontakt',
    body: 'Guten Tag {nombre}! ✨ Mein Name ist {concierge} von Vermilion Routes Ecuador. Wir haben Ihre Anfrage für {destino} erhalten und bereiten Ihre maßgeschneiderte Luxusexpedition vor. Wir freuen uns sehr darauf, Ihre Traumreise zu gestalten.',
  },
];

const INITIAL_GENEALOGY: GenealogyNode = {
  username: 'pablo.g',
  name: 'Pablo Fabricio García Flores (Founder)',
  email: 'pablofgarciaf@gmail.com',
  level: 0,
  rank: 'Founder & Root',
  totalSales: 0,
  recruitsCount: 0,
  status: 'active',
  children: [],
};

/** Origen legible de una solicitud web guardada en `bookings`. */
function inquirySource(raw: Record<string, any>): string {
  if (raw.tourId === 'ai-concierge-lead') return 'ai_concierge';
  if (String(raw.tourTitle || '').startsWith('Plan my trip')) return 'plan_trip';
  if (raw.tourId && raw.tourId !== 'general-inquiry') return 'tour_inquiry';
  return 'contact_form';
}

/** Frase corta de lo que pidió el cliente en una solicitud web. */
function inquiryInterest(raw: Record<string, any>, source: string): string {
  const dest = raw.destination ? String(raw.destination) : '';
  if (source === 'ai_concierge') return `Conversó con Pyro (IA)${dest ? ` sobre ${dest}` : ''}`;
  if (source === 'plan_trip') return `Pidió propuesta a medida${dest ? `: ${dest}` : ''}`;
  if (source === 'tour_inquiry') return `Consulta por el tour: ${raw.tourTitle || raw.tourId}`;
  return `Formulario de contacto${dest ? `: ${dest}` : ''}`;
}

/** Convierte una solicitud guardada en `bookings` al formato de lead del CRM. */
function bookingToInquiryLead(id: string, raw: Record<string, any>): CrmLead {
  const source = inquirySource(raw);
  const createdAt = typeof raw.createdAt === 'string'
    ? raw.createdAt
    : (raw.createdAt?.toDate ? raw.createdAt.toDate().toISOString() : new Date().toISOString());
  return {
    id,
    customerName: raw.customerName || 'Prospecto Web',
    customerEmail: raw.customerEmail || '',
    customerPhone: raw.customerPhone || '',
    country: raw.country || '',
    locale: raw.locale || '',
    destination: raw.destination || 'Ecuador & Galápagos',
    passengersCount: Number(raw.passengersCount) || parseInt(String(raw.guestsCount || ''), 10) || 2,
    estimatedBudget: Number(raw.estimatedBudget) || 0,
    travelDates: raw.travelDates || 'Por coordinar',
    status: (raw.leadStatus as LeadStatus) || 'new',
    assignedOperatorId: raw.assignedOperatorId || '',
    assignedOperatorName: raw.assignedOperatorName || '',
    notes: [raw.tourTitle, raw.message].filter(Boolean).join(' — '),
    observations: raw.observations || [],
    source,
    sourceCollection: 'bookings',
    interest: inquiryInterest(raw, source),
    requestDetails: raw.message ? String(raw.message) : '',
    guestsText: raw.guestsCount ? String(raw.guestsCount) : '',
    emailStatus: raw.emailStatus,
    marketingConsent: raw.marketingConsent === true,
    marketingConsentAt: typeof raw.marketingConsentAt === 'string' ? raw.marketingConsentAt : undefined,
    createdAt,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : createdAt,
  };
}

async function getAdminFetchHeaders() {
  const token = await auth.currentUser?.getIdToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function useCrmData() {
  const [users, setUsers] = useState<SystemUser[]>(INITIAL_USERS);
  // Leads de la colección `leads` (guía PDF, etc.) + solicitudes web guardadas en `bookings`
  const [leadsCollection, setLeadsCollection] = useState<CrmLead[]>(INITIAL_LEADS);
  const [webInquiries, setWebInquiries] = useState<CrmLead[]>([]);
  const inquiryIdsRef = useRef<Set<string>>(new Set());
  const leads = useMemo(
    () => [...leadsCollection, ...webInquiries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ),
    [leadsCollection, webInquiries]
  );
  /** Actualiza un lead en memoria esté en la lista que esté. */
  const patchLead = useCallback((leadId: string, patch: (l: CrmLead) => CrmLead) => {
    const apply = (prev: CrmLead[]) => prev.map((l) => (l.id === leadId ? patch(l) : l));
    setLeadsCollection(apply);
    setWebInquiries(apply);
  }, []);
  const [bookings, setBookings] = useState<CrmBooking[]>(INITIAL_BOOKINGS);
  const [waTemplates] = useState<WhatsAppTemplate[]>(INITIAL_WHATSAPP_TEMPLATES);
  const [genealogy, setGenealogy] = useState<GenealogyNode>(INITIAL_GENEALOGY);
  const [loading, setLoading] = useState(false);

  // Firestore & API Synchronization
  useEffect(() => {
    // We rely exclusively on Firebase Firestore snapshot listeners below
    // for real-time bookings sync.

    let unsubscribeUsers: (() => void) | undefined;
    let unsubscribeLeads: (() => void) | undefined;
    let unsubscribeBookings: (() => void) | undefined;
    let unsubscribeAffiliates: (() => void) | undefined;

    try {
      if (db) {
        // Por el servidor: la lectura directa traería la cédula completa al navegador.
        if (auth) {
          unsubscribeAffiliates = onAuthStateChanged(auth, (user) => {
            if (!user) return;
            authFetch<{ affiliates: any[] }>('/api/admin/affiliates', {}, user).then(({ affiliates: affList }) => {
              const root = affList.find((a) => a.username === 'pablo.g') || affList[0];
            if (root) {
              const children = affList
                .filter((a) => a.parentId === root.username && a.username !== root.username)
                .map((c) => ({
                  username: c.username,
                  name: c.name || c.username,
                  email: c.email || '',
                  level: 1,
                  rank: c.rank || 'Standard',
                  totalSales: Number(c.monthlyVolume || c.salesCount || 0),
                  recruitsCount: 0,
                  status: (c.isActive ? 'active' : 'inactive') as 'active' | 'inactive',
                  children: [],
                }));

              setGenealogy({
                username: root.username,
                name: root.name || 'Pablo Fabricio García Flores (Founder)',
                email: root.email || 'pablofgarciaf@gmail.com',
                level: 0,
                rank: 'Founder & Root',
                totalSales: Number(root.salesCount || root.monthlyVolume || 0),
                recruitsCount: children.length,
                status: 'active',
                children,
              });
            }
            }).catch((err) => console.warn('[useCrmData] affiliates genealogy notice:', err.message));
          });
        }

        const usersCol = collection(db, 'usuarios');
        unsubscribeUsers = onSnapshot(usersCol, (snap) => {
          if (!snap.empty) {
            const list: SystemUser[] = [];
            snap.forEach((d) => list.push({ ...(d.data() as SystemUser), id: d.id }));
            setUsers(list);
          }
        }, (err) => console.warn('[useCrmData] usuarios notice:', err.message));

        const leadsCol = collection(db, 'leads');
        unsubscribeLeads = onSnapshot(leadsCol, (snap) => {
          if (!snap.empty) {
            const list: CrmLead[] = [];
            snap.forEach((d) => {
              const raw = d.data() as any;
              if (raw.archived) return;
              const customerName = raw.customerName || raw.name || (raw.email ? raw.email.split('@')[0] : 'Prospecto Web');
              const customerEmail = raw.customerEmail || raw.email || '';
              const isVolcano = String(raw.tourId || '').includes('volcano') || String(raw.tourName || '').includes('Volcanes');
              const estBudget = Number(raw.estimatedBudget) || 0;
              const dest = raw.destination || (isVolcano ? 'Andes & Volcanes' : 'Galapagos');
              const status: LeadStatus = (raw.status as LeadStatus) || 'new';

              list.push({
                id: d.id,
                customerName,
                customerEmail,
                customerPhone: raw.customerPhone || raw.phone || '',
                country: raw.country || '',
                locale: raw.locale || '',
                destination: dest,
                passengersCount: Number(raw.passengersCount) || 2,
                estimatedBudget: estBudget,
                travelDates: raw.travelDates || 'Por coordinar',
                status,
                assignedOperatorId: raw.assignedOperatorId || 'info@vermilionroutes.com',
                assignedOperatorName: raw.assignedOperatorName || 'Jairo Ludeña',
                notes: raw.notes || `Interés en: ${raw.tourName || raw.tourId || 'Expedición'}`,
                observations: raw.observations || [],
                source: raw.source || 'web_lead',
                interest: raw.source === 'lead_magnet'
                  ? 'Pidió la guía PDF Ecuador & Galápagos (banner de la web)'
                  : raw.source === 'pdf_download'
                  ? `Descargó el itinerario en PDF: ${raw.tourName || raw.tourId || 'tour'}`
                  : (raw.notes || `Interés en: ${raw.tourName || raw.tourId || 'Expedición'}`),
                requestDetails: raw.source === 'pdf_download' ? '' : (raw.message || ''),
                // La descarga del PDF no envía ningún correo (ni al cliente ni al equipo).
                emailStatus: raw.emailStatus || (raw.source === 'pdf_download' ? { team: 'none', customer: 'none' } : undefined),
                marketingConsent: raw.marketingConsent === true,
                marketingConsentAt: typeof raw.marketingConsentAt === 'string' ? raw.marketingConsentAt : undefined,
                affiliateReferralCode: raw.affiliateReferralCode || raw.affiliateCode || '',
                createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : (raw.createdAt?.toDate ? raw.createdAt.toDate().toISOString() : new Date().toISOString()),
                updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
              });
            });
            setLeadsCollection(list);
          } else {
            setLeadsCollection([]);
          }
        }, (err) => console.warn('[useCrmData] leads notice:', err.message));

        const bookingsCol = collection(db, 'bookings');
        unsubscribeBookings = onSnapshot(bookingsCol, (snap) => {
          if (!snap.empty) {
            const list: CrmBooking[] = [];
            const inquiries: CrmLead[] = [];
            const seenCodes = new Set<string>();

            snap.forEach((d) => {
              const raw = d.data() as any;
              if (raw.archived) return;

              // Solicitudes de la web: van al pipeline de leads, no a reservas/finanzas,
              // y nunca entran en la purga automática de abajo.
              if (isWebInquiry(raw)) {
                inquiries.push(bookingToInquiryLead(d.id, raw));
                return;
              }
              const refCode = String(raw.bookingCode || raw.refCode || `VR-${d.id.slice(-6)}`).trim();

              // Auto-purge dummy test records
              const isTest =
                d.id.toUpperCase().includes('TEST') ||
                refCode.toUpperCase().includes('TEST') ||
                String(raw.customerName || '').toLowerCase().includes('test customer');

              // Registros de prueba y duplicados: se OCULTAN en el CRM; nunca se borran desde el navegador.
              if (isTest || seenCodes.has(refCode)) return;
              seenCodes.add(refCode);

              const amount = Number(raw.paidAmount || raw.amountPaid || raw.totalAmount || 0);
              const pax = Number(raw.passengersCount) || (typeof raw.guestsCount === 'string' ? parseInt(raw.guestsCount) : 2) || 2;
              const dates = raw.travelStartDate || raw.travelDates || 'Por coordinar';

              const normalized: CrmBooking = {
                id: d.id,
                bookingCode: refCode,
                tourTitle: raw.tourTitle || 'Expedición Vermilion',
                destination: raw.destination || 'Galapagos & Andes',
                customerName: raw.customerName || 'Viajero Vermilion',
                customerEmail: raw.customerEmail || '',
                customerPhone: raw.customerPhone || '',
                passengersCount: pax,
                totalAmount: Number(raw.totalAmount || amount || 0),
                paidAmount: amount,
                directCosts: Number(raw.directCosts || amount * 0.55),
                status: (raw.status === 'confirmed' ? 'deposit_confirmed' : (raw.status || 'deposit_confirmed')),
                travelStartDate: dates,
                travelEndDate: raw.travelEndDate || dates,
                assignedOperatorId: raw.assignedOperatorId || '',
                assignedOperatorName: raw.assignedOperatorName || '',
                affiliateId: raw.affiliateCode || raw.affiliateId || '',
                affiliateCommissionAmount: raw.affiliateCommissionAmount || (raw.affiliateCode ? Math.round(amount * 0.1) : 0),
                affiliateCommissionStatus: raw.affiliateCommissionStatus || (raw.affiliateCode ? 'ready_for_review' : 'pending'),
                operatorCommissionAmount: raw.operatorCommissionAmount || 250,
                operatorCommissionStatus: raw.operatorCommissionStatus || 'pending',
                paymentReference: raw.transferRef || raw.paymentReference || refCode,
                vipGiftAssigned: raw.vipGiftAssigned || 'Pakari Imperial Edition & Sombrero Montecristi',
                vipGiftDelivered: !!raw.vipGiftDelivered,
                runSheet: raw.runSheet || [],
                passengersList: raw.passengersList || [],
                createdAt: raw.createdAt || new Date().toISOString(),
                updatedAt: raw.updatedAt || new Date().toISOString(),
                ...raw,
              };
              list.push(normalized);
            });
            list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setBookings(list);
            inquiryIdsRef.current = new Set(inquiries.map((l) => l.id));
            setWebInquiries(inquiries);
          } else {
            setBookings([]);
            inquiryIdsRef.current = new Set();
            setWebInquiries([]);
          }
        }, (err) => console.warn('[useCrmData] bookings notice:', err.message));

      }
    } catch (e) {
      console.warn('[useCrmData] Firestore init notice:', e);
    }

    return () => {
      if (unsubscribeUsers) unsubscribeUsers();
      if (unsubscribeLeads) unsubscribeLeads();
      if (unsubscribeBookings) unsubscribeBookings();
      if (unsubscribeAffiliates) unsubscribeAffiliates();
    };
  }, []);

  // Update Lead Status
  const updateLeadStatus = useCallback(async (leadId: string, newStatus: CrmLead['status']) => {
    const updatedAt = new Date().toISOString();
    patchLead(leadId, (l) => ({ ...l, status: newStatus, updatedAt }));
    if (db) {
      try {
        // Las solicitudes web viven en `bookings`: su estado de lead va en `leadStatus`
        // para no pisar el `status` de reserva que usa el resto del panel.
        if (inquiryIdsRef.current.has(leadId)) {
          await updateDoc(doc(db, 'bookings', leadId), { leadStatus: newStatus, updatedAt });
        } else {
          await updateDoc(doc(db, 'leads', leadId), { status: newStatus, updatedAt });
        }
      } catch (err) {
        console.warn('Could not sync lead status to firestore:', err);
      }
    }
  }, [patchLead]);

  // No borra datos ni PII: los oculta del pipeline y deja trazabilidad para recuperación.
  const archiveLead = useCallback(async (leadId: string) => {
    const updates = { archived: true, archivedAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    setLeadsCollection((previous) => previous.filter((lead) => lead.id !== leadId));
    setWebInquiries((previous) => previous.filter((lead) => lead.id !== leadId));
    if (!db) return;
    try {
      await updateDoc(doc(db, inquiryIdsRef.current.has(leadId) ? 'bookings' : 'leads', leadId), updates);
    } catch (error) {
      console.warn('Could not archive lead in firestore:', error);
    }
  }, []);

  // Add Lead Observation
  const addLeadObservation = useCallback(async (leadId: string, text: string, authorEmail: string, authorName: string) => {
    const newObs = { text, authorEmail, authorName, createdAt: new Date().toISOString() };
    patchLead(leadId, (l) => ({
      ...l,
      observations: [...(l.observations || []), newObs],
      updatedAt: new Date().toISOString(),
    }));
    if (db) {
      try {
        const leadRef = doc(db, inquiryIdsRef.current.has(leadId) ? 'bookings' : 'leads', leadId);
        const leadSnap = await getDoc(leadRef);
        if (leadSnap.exists()) {
          const data = leadSnap.data();
          const observations = [...(data.observations || []), newObs];
          await updateDoc(leadRef, { observations, updatedAt: new Date().toISOString() });
        }
      } catch (err) {
        console.warn('Could not add observation to firestore:', err);
      }
    }
  }, [patchLead]);

  // Assign Operator to Booking
  const assignOperatorToBooking = useCallback(async (bookingId: string, operatorEmail: string, operatorName: string) => {
    const updates = { assignedOperatorId: operatorEmail, assignedOperatorName: operatorName, updatedAt: new Date().toISOString() };
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...updates } : b))
    );
    getAdminFetchHeaders().then((headers) => fetch('/api/crm/bookings', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id: bookingId, updates }),
    })).catch((e) => console.warn('[useCrmData] API update notice:', e));
    if (db) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), updates);
      } catch (err) {
        console.warn('Could not sync operator assignment to firestore:', err);
      }
    }
  }, []);

  // Operator Signals Trip Completed
  const signalTripCompleted = useCallback(async (bookingId: string, operatorName: string) => {
    const updates = {
      status: 'completed' as const,
      operatorCommissionStatus: 'ready_for_review' as const,
      updatedAt: new Date().toISOString(),
    };
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? {
        ...b,
        ...updates,
        affiliateCommissionStatus: b.affiliateCommissionStatus === 'paid' ? 'paid' : 'ready_for_review',
      } : b))
    );
    getAdminFetchHeaders().then((headers) => fetch('/api/crm/bookings', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id: bookingId, updates }),
    })).catch((e) => console.warn('[useCrmData] API update notice:', e));
    if (db) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), updates);
      } catch (err) {
        console.warn('Could not sync trip completion to firestore:', err);
      }
    }
  }, []);



  // Admin approves & marks commission as paid with bank reference
  const approveAndPayCommission = useCallback(async (
    bookingId: string,
    beneficiaryType: 'affiliate' | 'operator',
    paymentRef: string
  ) => {
    const updatePayload: any = {
      paymentReference: paymentRef,
      updatedAt: new Date().toISOString(),
    };
    if (beneficiaryType === 'affiliate') updatePayload.affiliateCommissionStatus = 'paid';
    if (beneficiaryType === 'operator') updatePayload.operatorCommissionStatus = 'paid';

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        return {
          ...b,
          ...updatePayload,
        };
      })
    );
    getAdminFetchHeaders().then((headers) => fetch('/api/crm/bookings', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id: bookingId, updates: updatePayload }),
    })).catch((e) => console.warn('[useCrmData] API update notice:', e));
    if (db) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), updatePayload);
      } catch (err) {
        console.warn('Could not sync commission payment to firestore:', err);
      }
    }
  }, []);

  // Mark Pakari Amenity Delivered
  const markPakariDelivered = useCallback(async (bookingId: string, operatorName: string) => {
    const now = new Date().toISOString();
    const updates = { vipGiftDelivered: true, vipGiftDeliveredAt: now, updatedAt: now };
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, ...updates } : b
      )
    );
    getAdminFetchHeaders().then((headers) => fetch('/api/crm/bookings', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id: bookingId, updates }),
    })).catch((e) => console.warn('[useCrmData] API update notice:', e));
    if (db) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), updates);
      } catch (err) {
        console.warn('Could not sync amenity delivery to firestore:', err);
      }
    }
  }, []);

  // Update RunSheet Day Status
  const updateRunSheetDayStatus = useCallback(async (
    bookingId: string,
    dayNumber: number,
    newStatus: RunSheetDay['status'],
    notes?: string
  ) => {
    const now = new Date().toISOString();
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId || !b.runSheet) return b;
        const updatedRunSheet = b.runSheet.map((d) =>
          d.dayNumber === dayNumber ? { ...d, status: newStatus, notes: notes || d.notes } : d
        );
        return { ...b, runSheet: updatedRunSheet, updatedAt: now };
      })
    );
  }, []);

  // Create new user in 'usuarios'
  const createSystemUser = useCallback(async (newUser: Omit<SystemUser, 'createdAt'>) => {
    // La cédula completa va a una colección que solo lee el servidor; aquí quedan los 4 últimos.
    const { cedula, ...publicData } = newUser;
    const userDoc: SystemUser = {
      ...publicData,
      ...(cedula ? { cedulaLast4: maskId(cedula) } : {}),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev.filter((u) => u.email !== userDoc.email), userDoc]);
    if (db) {
      try {
        await setDoc(doc(db, 'usuarios', userDoc.email.toLowerCase().trim()), userDoc);
        if (cedula) {
          await authFetch('/api/admin/user-id', {
            method: 'POST',
            body: JSON.stringify({ email: userDoc.email, cedula }),
          });
        }
      } catch (err) {
        console.error('Error creating user in firestore:', err);
        throw err;
      }
    }
    return userDoc;
  }, []);

  // Update Booking Status
  const updateBookingStatus = useCallback(async (bookingId: string, newStatus: CrmBooking['status']) => {
    const updates: any = { status: newStatus, updatedAt: new Date().toISOString() };
    if (newStatus === 'completed') {
      updates.operatorCommissionStatus = 'ready_for_review';
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, ...updates } : b))
    );
    getAdminFetchHeaders().then((headers) => fetch('/api/crm/bookings', {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ id: bookingId, updates }),
    })).catch((e) => console.warn('[useCrmData] API update notice:', e));
    if (db) {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), updates);
      } catch (err) {
        console.warn('Could not sync booking status to firestore:', err);
      }
    }
  }, []);

  return {
    users,
    leads,
    bookings,
    waTemplates,
    genealogy,
    loading,
    updateLeadStatus,
    archiveLead,
    updateBookingStatus,
    addLeadObservation,
    assignOperatorToBooking,
    signalTripCompleted,
    approveAndPayCommission,
    markPakariDelivered,
    updateRunSheetDayStatus,
    createSystemUser,
  };
}
