"use client";

import type { Producto } from "@/lib/types";
import { useComparar } from "@/components/comparar/CompararProvider";

type Variante = "card" | "ficha";

/*
  El indicador de estado va en --ink invertido y no en rojo a propósito: el
  rojo es del CTA de WhatsApp, que sigue siendo la acción principal tanto en
  la tarjeta como en la ficha. Comparar es una acción de apoyo y tiene que
  leerse como tal.
*/
const clases: Record<Variante, string> = {
  card: "flex w-full items-center justify-center gap-2 px-3 py-2.5",
  ficha:
    "inline-flex h-12 items-center justify-center gap-2 border-2 border-line-strong px-6",
};

export function CompararToggle({
  producto,
  variante = "card",
}: {
  producto: Producto;
  variante?: Variante;
}) {
  const { estaSeleccionado, alternar } = useComparar();
  const activo = estaSeleccionado(producto.slug);

  return (
    <button
      type="button"
      onClick={() => alternar(producto)}
      aria-pressed={activo}
      // El nombre accesible arranca con el texto visible (WCAG 2.5.3) y
      // suma el producto, que en la grilla es lo único que distingue un
      // botón "Comparar" de los otros doce.
      aria-label={`Comparar ${producto.nombre}`}
      className={`${clases[variante]} type-data transition-colors duration-150 ${
        activo ? "text-ink" : "text-muted hover:text-ink"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-4 w-4 shrink-0 items-center justify-center border text-[11px] leading-none transition-colors duration-150 ${
          // --muted y no --line-strong: en el Lado B el borde fuerte queda en
          // 1.64:1 contra la superficie y la casilla vacía no se vería.
          activo ? "border-ink bg-ink text-bg" : "border-muted"
        }`}
      >
        {activo ? "✓" : ""}
      </span>
      Comparar
    </button>
  );
}
