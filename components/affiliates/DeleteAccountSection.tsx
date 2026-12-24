'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { signOut } from 'firebase/auth';
import { Trash2 } from 'lucide-react';
import { auth } from '@/lib/firebase';

type Status = 'idle' | 'working' | 'done' | 'error';

/** Baja de la cuenta de embajador. La API borra el acceso y los datos personales (ver /privacy-policy, apartado 8). */
export function DeleteAccountSection() {
  const t = useTranslations('account');
  const locale = useLocale();
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  const failureMessage = (error?: string, amountUsd?: number) => {
    if (error === 'BALANCE_PENDING') {
      const amount = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(amountUsd ?? 0);
      return t('balanceBlocked', { amount });
    }
    if (error === 'WITHDRAWAL_PENDING') return t('withdrawalBlocked');
    if (error === 'PROTECTED_ACCOUNT') return t('protectedBlocked');
    return t('error');
  };

  const handleDelete = async () => {
    if (!auth || !auth.currentUser || status === 'working' || status === 'done') return;
    setStatus('working');
    setMessage('');
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/account/delete', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: true }),
      });
      const json = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string; amountUsd?: number };
      if (!res.ok || !json.success) {
        setStatus('error');
        setMessage(failureMessage(json.error, json.amountUsd));
        return;
      }

      setStatus('done');
      setMessage(t('done'));
      await signOut(auth).catch(() => undefined);
      localStorage.removeItem('vr_affiliate_user');
      setTimeout(() => router.replace(`/${locale}`), 2500);
    } catch {
      setStatus('error');
      setMessage(t('error'));
    }
  };

  return (
    <section
      aria-labelledby="delete-account-title"
      className="bg-white dark:bg-zinc-900 border border-rose-200 dark:border-rose-900/40 rounded-[20px] p-6 space-y-4"
    >
      <div className="space-y-1">
        <h2 id="delete-account-title" className="text-sm font-semibold text-zinc-900 dark:text-white">
          {t('title')}
        </h2>
        <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">{t('intro')}</p>
      </div>

      <label className="flex items-start gap-2 text-xs leading-relaxed text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 accent-rose-600"
        />
        <span>{t('confirmLabel')}</span>
      </label>

      <button
        type="button"
        onClick={handleDelete}
        disabled={!confirmed || status === 'working' || status === 'done'}
        className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl border border-rose-500/40 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 disabled:opacity-50 disabled:cursor-not-allowed text-xs font-bold uppercase tracking-wider transition-colors"
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
        {status === 'working' ? t('working') : t('button')}
      </button>

      <p
        role="status"
        aria-live="polite"
        className={`min-h-4 text-xs ${status === 'done' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}
      >
        {message}
      </p>
    </section>
  );
}
