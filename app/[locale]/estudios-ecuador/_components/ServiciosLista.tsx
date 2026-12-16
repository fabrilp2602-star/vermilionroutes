import type { Listas } from '../_lib/types';
import type { UiStrings } from '../_lib/ui';

function Bloque({ titulo, items }: { titulo: string; items: string[] }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xs font-medium uppercase tracking-[0.15em] text-[#C9A84C]">{titulo}</h3>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-sm leading-relaxed text-[#A9A9A9]">
            <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#C9A84C]" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ServiciosLista({
  incluidos,
  excluidos,
  ui,
}: {
  incluidos: Listas;
  excluidos: Listas;
  ui: UiStrings;
}) {
  const grupos = (l: Listas) => (
    <div className="space-y-6">
      <Bloque titulo={ui.continental} items={l.continental} />
      <Bloque titulo={ui.galapagos} items={l.galapagos} />
      <Bloque titulo={ui.amazonia} items={l.amazonia} />
    </div>
  );
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-6 sm:p-8">
        <h3 className="mb-6 font-serif text-xl font-light text-[#D4D4D4]">{ui.included}</h3>
        {grupos(incluidos)}
      </div>
      <div className="rounded-3xl border border-white/8 bg-white/[0.03] p-6 sm:p-8">
        <h3 className="mb-6 font-serif text-xl font-light text-[#D4D4D4]">{ui.notIncluded}</h3>
        {grupos(excluidos)}
      </div>
    </div>
  );
}
