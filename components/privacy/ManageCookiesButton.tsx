'use client';

const PILL_CLASS = 'inline-flex items-center rounded-full border border-emerald-700 px-5 py-2.5 text-sm font-semibold text-emerald-300 transition-colors hover:bg-emerald-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400';

/** Reabre el banner de cookies. ConsentManager escucha el evento `vr-open-consent`. */
export function ManageCookiesButton({ label, className = PILL_CLASS }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('vr-open-consent'))}
      className={className}
    >
      {label}
    </button>
  );
}
