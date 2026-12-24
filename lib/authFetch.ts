import type { User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

/** Llama a una ruta propia con el ID token del usuario. Lanza el código de error del servidor. */
export async function authFetch<T = any>(url: string, init: RequestInit = {}, user?: User): Promise<T> {
  const current = user || auth?.currentUser;
  if (!current) throw new Error('UNAUTHENTICATED');

  const res = await fetch(url, {
    ...init,
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await current.getIdToken()}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data as T;
}
