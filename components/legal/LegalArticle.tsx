import type { ReactNode } from 'react';
import Link from 'next/link';
import type { LegalBlock, LegalDocument } from '@/lib/legal/types';

type LegalArticleProps = {
  locale: string;
  doc: LegalDocument;
  /** Icono decorativo de la insignia superior. */
  icon: ReactNode;
  /** Bloque opcional entre la cabecera y las secciones (datos del responsable, botones). */
  children?: ReactNode;
};

function renderBlock(block: LegalBlock, key: number): ReactNode {
  if (block.kind === 'p') {
    return <p key={key}>{block.text}</p>;
  }
  if (block.kind === 'ul') {
    return (
      <ul key={key} className="list-disc pl-6 space-y-1.5">
        {block.items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  }
  return (
    <div key={key} className="overflow-x-auto rounded-xl border border-zinc-800">
      <table className="w-full min-w-[32rem] text-left text-xs sm:text-sm">
        <thead className="bg-zinc-950 text-zinc-200">
          <tr>
            {block.head.map((head, i) => (
              <th key={i} scope="col" className="px-3 py-2.5 font-semibold">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800">
          {block.rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className="px-3 py-2.5 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Renderiza un documento legal: un solo H1, secciones H2 y enlaces internos con prefijo de idioma.
 * Es un componente de servidor: no usa hooks ni estado.
 */
export function LegalArticle({ locale, doc, icon, children }: LegalArticleProps) {
  return (
    <article className="space-y-10">
      <header className="space-y-4 text-center sm:text-left border-b border-zinc-800 pb-8">
        <p className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
          <span aria-hidden="true" className="inline-flex">
            {icon}
          </span>
          <span>{doc.badge}</span>
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif text-white tracking-tight">{doc.h1}</h1>
        <p className="text-zinc-400 text-xs sm:text-sm">{doc.updated}</p>
        <p className="text-zinc-300 text-sm sm:text-base leading-relaxed">{doc.intro}</p>
      </header>

      {children}

      <div className="space-y-8 text-zinc-300 text-sm sm:text-base leading-relaxed">
        {doc.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="space-y-3 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-6"
          >
            <h2 className="text-lg font-bold text-white">{section.title}</h2>
            {section.blocks.map((block, i) => renderBlock(block, i))}
          </section>
        ))}
      </div>

      {doc.links && doc.links.length > 0 ? (
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
          {doc.links.map((link) => (
            <li key={link.path}>
              <Link
                href={`/${locale}${link.path}`}
                className="text-emerald-400 underline-offset-4 hover:text-emerald-300 hover:underline"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
