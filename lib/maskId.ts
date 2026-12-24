/** Cédula o pasaporte para mostrar: solo los 4 últimos caracteres. */
export function maskId(value?: string | null): string {
  const clean = String(value || '').trim();
  if (!clean) return '';
  return clean.length > 4 ? `••••${clean.slice(-4)}` : '••••';
}
