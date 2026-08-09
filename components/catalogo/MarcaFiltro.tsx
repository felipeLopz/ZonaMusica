"use client";

import { useFiltrosUrl } from "@/lib/catalogo/useFiltrosUrl";
import { DataLabel } from "@/components/ui/DataLabel";
import type { MarcaFacet } from "@/lib/catalogo/filtros";

/**
 * A partir de acá la lista de marcas recupera su scroll propio. Con las
 * marcas que hay hoy no se alcanza y se ven todas de una: un contenedor
 * que scrollea con 10 ítems esconde opciones sin necesidad. El umbral se
 * evalúa contra los datos, así aparece solo si el catálogo crece.
 */
const MARCAS_ANTES_DE_SCROLL = 15;

export function MarcaFiltro({
  marcas,
  seleccionadas,
  idPrefix,
}: {
  marcas: MarcaFacet[];
  seleccionadas: string[];
  idPrefix: string;
}) {
  const { actualizar } = useFiltrosUrl("push");

  function toggle(marca: string, checked: boolean) {
    const siguientes = checked
      ? [...seleccionadas, marca]
      : seleccionadas.filter((m) => m !== marca);
    actualizar({ marca: siguientes.length ? siguientes : null });
  }

  if (marcas.length === 0) return null;

  const conScroll = marcas.length > MARCAS_ANTES_DE_SCROLL;

  return (
    <fieldset>
      <legend className="sr-only">Marca</legend>
      <DataLabel className="mb-3 block text-muted">Marca</DataLabel>
      <ul
        className={`flex flex-col gap-2.5 ${
          conScroll ? "max-h-56 overflow-y-auto pr-1" : ""
        }`}
      >
        {marcas.map(({ marca, cantidad }) => {
          const id = `${idPrefix}-marca-${marca}`;
          const checked = seleccionadas.includes(marca);
          return (
            <li key={marca} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2.5">
                <input
                  id={id}
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => toggle(marca, e.target.checked)}
                  className="h-4 w-4 shrink-0 accent-red"
                />
                <label htmlFor={id} className="text-[14px] text-ink">
                  {marca}
                </label>
              </span>
              <span className="type-data text-muted">{cantidad}</span>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
