"use client";

import { IconMenos, IconPlus } from "@/components/ui/Icons";
import { MAX_CANTIDAD } from "@/lib/consulta/consulta";

/**
 * Control de cantidad. Dos botones y un número: no es un <input number>
 * porque en mobile abre el teclado numérico para escribir un "2".
 *
 * El número va en un aria-live propio para que al tocar + o − el lector de
 * pantalla cante la cantidad nueva sin tener que volver a leerlo.
 */
export function SelectorCantidad({
  cantidad,
  onCambiar,
  etiqueta,
  /** El − del mínimo quita el producto en el panel, pero en la ficha solo se frena */
  minimo = 1,
  compacto = false,
}: {
  cantidad: number;
  onCambiar: (cantidad: number) => void;
  etiqueta: string;
  minimo?: number;
  compacto?: boolean;
}) {
  const alto = compacto ? "h-8 w-8" : "h-11 w-11";
  const clase = `flex ${alto} shrink-0 items-center justify-center border border-muted text-ink transition-colors duration-150 hover:border-ink hover:bg-ink hover:text-bg disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent disabled:hover:text-ink`;

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onCambiar(cantidad - 1)}
        disabled={cantidad <= minimo}
        aria-label={`Quitar una unidad de ${etiqueta}`}
        className={clase}
      >
        <IconMenos className="h-4 w-4" />
      </button>

      <output
        aria-live="polite"
        aria-label={`Cantidad de ${etiqueta}`}
        className={`${compacto ? "min-w-8" : "min-w-11"} text-center font-mono text-[14px] tabular-nums text-ink`}
      >
        {cantidad}
      </output>

      <button
        type="button"
        onClick={() => onCambiar(cantidad + 1)}
        disabled={cantidad >= MAX_CANTIDAD}
        aria-label={`Agregar una unidad de ${etiqueta}`}
        className={clase}
      >
        <IconPlus className="h-4 w-4" />
      </button>
    </div>
  );
}
