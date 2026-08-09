import Link from "next/link";
import { CATEGORIAS } from "@/lib/data/categorias";
import {
  chipsDeFiltros,
  hayFiltrosActivos,
  ordenesDisponibles,
  type FiltrosCatalogo,
} from "@/lib/catalogo/filtros";
import { construirHref } from "@/lib/catalogo/url";
import { BuscadorInput } from "@/components/catalogo/BuscadorInput";
import { OrdenSelect } from "@/components/catalogo/OrdenSelect";

export function CatalogoHeader({
  filtros,
  total,
  searchParams,
  conPrecios,
}: {
  filtros: FiltrosCatalogo;
  total: number;
  searchParams: URLSearchParams;
  conPrecios: boolean;
}) {
  const categoriaActiva = filtros.cat
    ? CATEGORIAS.find((c) => c.id === filtros.cat)
    : undefined;
  const chips = chipsDeFiltros(filtros);
  const activos = hayFiltrosActivos(filtros);

  return (
    <div className="mb-8">
      <h1 className="type-h1 text-ink">{categoriaActiva?.nombre ?? "Catálogo"}</h1>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="sm:max-w-sm sm:flex-1">
          <BuscadorInput valorInicial={filtros.q} />
        </div>
        <OrdenSelect
          ordenActual={filtros.orden}
          ordenes={ordenesDisponibles(conPrecios)}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <p aria-live="polite" className="type-data text-muted">
          {total} resultado{total === 1 ? "" : "s"}
        </p>

        {chips.map((chip) => (
          <Link
            key={chip.key}
            href={construirHref("/catalogo", searchParams, chip.quitar)}
            aria-label={`Quitar filtro: ${chip.label}`}
            className="type-data flex items-center gap-2 border border-line-strong px-3 py-2 text-ink transition-colors duration-150 hover:border-red hover:text-red"
          >
            {chip.label}
            <span aria-hidden="true">×</span>
          </Link>
        ))}

        {activos && (
          <Link
            href="/catalogo"
            className="type-data ml-1 text-red underline-offset-4 hover:underline"
          >
            Limpiar todo
          </Link>
        )}
      </div>
    </div>
  );
}
