"use client";

import { useEffect, useRef, useState } from "react";
import { useFiltrosUrl } from "@/lib/catalogo/useFiltrosUrl";
import { DataLabel } from "@/components/ui/DataLabel";

const RANGOS_RAPIDOS: Array<{ label: string; min: number | null; max: number | null }> = [
  { label: "Hasta $300.000", min: null, max: 300000 },
  { label: "$300.000 a $700.000", min: 300000, max: 700000 },
  { label: "$700.000 a $1.500.000", min: 700000, max: 1500000 },
  { label: "Más de $1.500.000", min: 1500000, max: null },
];

export function PrecioFiltro({
  minInicial,
  maxInicial,
  idPrefix,
}: {
  minInicial: number | null;
  maxInicial: number | null;
  idPrefix: string;
}) {
  const { actualizar } = useFiltrosUrl("replace");
  const [minTexto, setMinTexto] = useState(minInicial?.toString() ?? "");
  const [maxTexto, setMaxTexto] = useState(maxInicial?.toString() ?? "");
  const montado = useRef(false);

  // Si el rango cambia desde afuera (atrás/adelante, chip, limpiar todo),
  // los inputs reflejan ese valor en vez de quedarse con lo tipeado antes.
  useEffect(() => {
    setMinTexto(minInicial?.toString() ?? "");
    setMaxTexto(maxInicial?.toString() ?? "");
  }, [minInicial, maxInicial]);

  useEffect(() => {
    if (!montado.current) {
      montado.current = true;
      return;
    }
    const id = setTimeout(() => {
      actualizar({ min: minTexto || null, max: maxTexto || null });
    }, 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minTexto, maxTexto]);

  function aplicarRango(min: number | null, max: number | null) {
    setMinTexto(min?.toString() ?? "");
    setMaxTexto(max?.toString() ?? "");
    actualizar({ min: min?.toString() ?? null, max: max?.toString() ?? null });
  }

  return (
    <fieldset>
      <legend className="sr-only">Precio</legend>
      <DataLabel className="mb-3 block text-muted">Precio</DataLabel>

      <div className="mb-4 flex items-center gap-3">
        <label htmlFor={`${idPrefix}-precio-min`} className="sr-only">
          Precio mínimo
        </label>
        <input
          id={`${idPrefix}-precio-min`}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Mín."
          value={minTexto}
          onChange={(e) => setMinTexto(e.target.value)}
          // --muted y no --line: el borde identifica el campo, y --line no
          // llega al 3:1 de WCAG 1.4.11 (ver globals.css).
          className="h-10 w-full min-w-0 border border-muted bg-surface px-3 text-[13px] text-ink placeholder:text-muted"
        />
        <span aria-hidden="true" className="text-muted">
          –
        </span>
        <label htmlFor={`${idPrefix}-precio-max`} className="sr-only">
          Precio máximo
        </label>
        <input
          id={`${idPrefix}-precio-max`}
          type="number"
          inputMode="numeric"
          min={0}
          placeholder="Máx."
          value={maxTexto}
          onChange={(e) => setMaxTexto(e.target.value)}
          // --muted y no --line: el borde identifica el campo, y --line no
          // llega al 3:1 de WCAG 1.4.11 (ver globals.css).
          className="h-10 w-full min-w-0 border border-muted bg-surface px-3 text-[13px] text-ink placeholder:text-muted"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {RANGOS_RAPIDOS.map((r) => {
          const activo = minInicial === r.min && maxInicial === r.max;
          return (
            <button
              key={r.label}
              type="button"
              onClick={() => aplicarRango(activo ? null : r.min, activo ? null : r.max)}
              aria-pressed={activo}
              // --muted y no --line en el estado inactivo: el borde
              // identifica el chip, y --line no llega al 3:1 (ver globals.css).
              className={`type-data border px-3 py-2 transition-colors duration-150 ${
                activo
                  ? "border-red-solid bg-red-solid text-red-ink"
                  : "border-muted text-ink hover:border-line-strong"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
