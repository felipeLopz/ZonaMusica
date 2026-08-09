import { DataLabel } from "@/components/ui/DataLabel";

/** Tabla de especificaciones. No renderiza nada si specs viene vacío. */
export function SpecsTable({ specs }: { specs: Record<string, string> }) {
  const filas = Object.entries(specs);
  if (filas.length === 0) return null;

  return (
    <section aria-labelledby="specs-titulo" className="mt-10">
      <h2 id="specs-titulo" className="type-h3 mb-4 text-ink">
        Especificaciones
      </h2>
      <dl className="border-t border-line">
        {filas.map(([etiqueta, valor]) => (
          <div
            key={etiqueta}
            className="flex items-baseline justify-between gap-6 border-b border-line py-3"
          >
            <dt>
              <DataLabel className="text-muted">{etiqueta}</DataLabel>
            </dt>
            <dd className="text-right font-mono text-[13px] tracking-[0.02em] text-ink">
              {valor}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
