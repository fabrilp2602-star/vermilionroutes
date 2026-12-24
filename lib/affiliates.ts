import { authFetch } from './authFetch';

// ─────────────────────────────────────────────
// CONSTANTS & BUSINESS RULES
// ─────────────────────────────────────────────

export const AFFILIATES_COLLECTION = 'affiliates';
export const COMMISSIONS_COLLECTION = 'affiliate_commissions';

/** Root user handle — Founder & Overflow Beneficiary */
export const ROOT_USERNAME = 'pablo.g';

/** Compensation Plan Constants ("10-3-2 Limitada") */
export const RATES = {
  seller: 0.10,    // 10% Infinito a vendedor directo
  padre: 0.03,     // 3% Padre (hasta $10,000 de venta del hijo)
  abuelo: 0.02,    // 2% Abuelo ($1,000 incondicional + $4,000 si está Activo)
  maxCommission: 0.15, // 15% máximo repartible con compresión inversa
};

/** Límites en USD acumulados por hijo/nieto */
export const CAPS = {
  padreMaxSaleVolume: 10000,    // Padre cobra 3% hasta los primeros $10,000 del hijo ($300 max)
  abueloTier1Volume: 1000,      // Abuelo cobra 2% sobre el 1er $1,000 incondicional ($20 max)
  abueloTier2Volume: 5000,      // Abuelo cobra 2% hasta $5,000 si está activo ($100 max)
  activeMinPersonalVolume: 1000 // $1,000 VP para estar activo
};

/** Fondos de Acciones del Fondo Global (6% total: 2% c/u) */
export const GLOBAL_POOLS = {
  pool1: { name: 'Piscina Negocio', target: 3000, percent: 0.02, estimatedShareValue: 60 },
  pool2: { name: 'Piscina Líder', target: 7000, percent: 0.02, estimatedShareValue: 140 },
  pool3: { name: 'Piscina Premium', target: 15000, percent: 0.02, estimatedShareValue: 450 },
};

// ─────────────────────────────────────────────
// INTERFACES
// ─────────────────────────────────────────────

export interface AffiliateAccount {
  id: string;             // Document ID === username (lowercase)
  username: string;       // Unique username, e.g. "pablo.g"
  email: string;          // For Auth login
  cedula: string;         // National ID / Passport (en el navegador solo llegan los 4 últimos)
  name: string;           // Full name
  phone?: string;
  address?: string;
  referralCode: string;   // Public ref code === username
  parentId: string;       // Direct sponsor handle (padre)
  granId: string;         // Grandparent handle (abuelo)
  grandparentId?: string; // Alias for granId
  ramaId: number | string;// Branch identifier ("1", "1.2", etc.)
  rama?: string;          // Hierarchy string
  rank: 'Standard' | 'Ejecutivo' | 'Premium' | 'Empresario';

  // Balances
  totalEarnings: number;
  availableBalance: number;
  pendingBalance: number;

  // Volumes
  salesCount: number;
  monthlyVolume: number;       // Personal Volume (VP)
  networkVolume: number;       // Total Group Volume (VG)
  cumulativePersonalVolume: number;

  // Flags & Auth
  isActive: boolean;           // Active status for grandparent bonus
  forcePasswordChange: boolean;// First login password change trigger
  isEmailVerified: boolean;
  authUid?: string;
  createdAt: string;
  updatedAt?: any;
}

// ─────────────────────────────────────────────
// HELPERS & LOOKUPS
// ─────────────────────────────────────────────

/** Datos públicos de un afiliado (sin correo, cédula, teléfono ni saldos). */
async function fetchPublicAffiliate(username: string): Promise<{ found: boolean; affiliate?: AffiliateAccount }> {
  const res = await fetch(`/api/affiliates/public?username=${encodeURIComponent(username)}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function isUsernameAvailable(username: string): Promise<boolean> {
  const clean = username?.trim().toLowerCase();
  if (!clean) return false;
  try {
    return !(await fetchPublicAffiliate(clean)).found;
  } catch {
    return false;
  }
}

/** Valida un código de referido. Solo devuelve campos públicos. */
export async function getAffiliateByCode(code: string): Promise<AffiliateAccount | null> {
  const clean = code?.trim().toLowerCase();
  if (!clean) return null;
  try {
    return (await fetchPublicAffiliate(clean)).affiliate || null;
  } catch (err) {
    console.warn('getAffiliateByCode error:', err);
    return null;
  }
}

/** Perfil propio del usuario con sesión iniciada. La lectura pasa por el servidor. */
export async function getAffiliateByEmail(email: string): Promise<AffiliateAccount | null> {
  const clean = email?.trim().toLowerCase();
  if (!clean) return null;
  try {
    const data = await authFetch('/api/affiliates/me', { cache: 'no-store' });
    const affiliate = data?.affiliate as AffiliateAccount | null;
    return affiliate && affiliate.email?.toLowerCase() === clean ? affiliate : null;
  } catch (err) {
    console.warn('getAffiliateByEmail error:', err);
    return null;
  }
}
