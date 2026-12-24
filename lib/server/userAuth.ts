import { NextResponse } from 'next/server';
import { getAdminAuth, FirebaseAdminUnavailableError } from '@/lib/firebaseAdmin';

export interface VerifiedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

/** Exige un ID token de Firebase (usuario normal, no necesariamente admin). */
export async function requireUser(req: Request): Promise<{ user: VerifiedUser } | { response: NextResponse }> {
  const header = req.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const unauthenticated = { response: NextResponse.json({ success: false, error: 'UNAUTHENTICATED' }, { status: 401 }) };
  if (!token) return unauthenticated;

  try {
    const decoded = await getAdminAuth().verifyIdToken(token);
    const email = (decoded.email || '').toLowerCase().trim();
    return email
      ? { user: { uid: decoded.uid, email, emailVerified: decoded.email_verified === true } }
      : unauthenticated;
  } catch (err) {
    if (err instanceof FirebaseAdminUnavailableError) {
      return { response: NextResponse.json({ success: false, error: err.code }, { status: 503 }) };
    }
    return unauthenticated;
  }
}
