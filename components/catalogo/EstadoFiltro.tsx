"use client";

import { useFiltrosUrl } from "@/lib/catalogo/useFiltrosUrl";
import { DataLabel } from "@/components/ui/DataLabel";
import { ESTADO_IDS } from "@/lib/catalogo/filtros";
import { ESTADO_CORTO } from "@/lib/producto";
import type { EstadoProducto } from "@/lib/types";

export function EstadoFiltro({
  seleccionados,
  idPrefix,
}: {
  seleccionados: EstadoProducto[];
  idPrefix: string;
}) {
  const { actualizar } = useFiltrosUrl("push");

  function toggle(estado: EstadoProducto, checked: boolean) {
    const siguientes = checked
      ? [...seleccionados, estado]
      : seleccionados.filter((e) => e !== estado);
    actualizar({ estado: siguientes.length ? siguientes : null });
  }

  return (
    <fieldset>
      <legend className="sr-only">Estado</legend>
      <DataLabel className="mb-3 block text-muted">Estado</DataLabel>
      <ul className="flex flex-col gap-2.5">
        {ESTADO_IDS.map((estado) => {
          const id = `${idPrefix}-estado-${estado}`;
          const checked = seleccionados.includes(estado);
          return (
            <li key={estado} className="flex items-center gap-2.5">
              <input
                id={id}
                type="checkbox"
                checked={checked}
                onChange={(e) => toggle(estado, e.target.checked)}
                className="h-4 w-4 shrink-0 accent-red"
              />
              <label htmlFor={id} className="text-[14px] text-ink">
                {ESTADO_CORTO[estado]}
              </label>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
