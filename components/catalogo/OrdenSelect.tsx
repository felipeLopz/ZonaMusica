"use client";

import { useFiltrosUrl } from "@/lib/catalogo/useFiltrosUrl";
import type { OrdenId } from "@/lib/catalogo/filtros";

const ETIQUETA: Record<OrdenId, string> = {
  relevancia: "Relevancia",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
  "nombre-asc": "Nombre A-Z",
  nuevos: "Más nuevos",
};

export function OrdenSelect({
  ordenActual,
  ordenes,
}: {
  ordenActual: OrdenId;
  /** Calculado de los datos: sin precios en el catálogo, las opciones de
      orden por precio no llegan acá (ver ordenesDisponibles). */
  ordenes: OrdenId[];
}) {
  const { actualizar } = useFiltrosUrl("push");

  return (
    <div className="flex shrink-0 items-center gap-2">
      <label htmlFor="catalogo-orden" className="type-data whitespace-nowrap text-muted">
        Ordenar
      </label>
      <select
        id="catalogo-orden"
        value={ordenActual}
        onChange={(e) =>
          actualizar({ orden: e.target.value === "relevancia" ? null : e.target.value })
        }
        // --muted y no --line: el borde identifica el select, y --line no
        // llega al 3:1 de WCAG 1.4.11 (ver globals.css).
        className="h-10 border border-muted bg-surface px-3 text-[13px] text-ink"
      >
        {ordenes.map((id) => (
          <option key={id} value={id}>
            {ETIQUETA[id]}
          </option>
        ))}
      </select>
    </div>
  );
}
