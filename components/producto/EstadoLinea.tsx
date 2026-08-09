import type { EstadoProducto } from "@/lib/types";
import { ESTADO_FICHA } from "@/lib/producto";

/**
 * Línea de estado de la ficha. Los tres estados tienen el mismo peso
 * visual: ninguno apaga el CTA, porque "sin stock" acá significa
 * "hay que hablar", no "no vendemos".
 */
export function EstadoLinea({ estado }: { estado: EstadoProducto }) {
  return (
    <p className="flex items-center gap-2.5 text-[14px] text-ink">
      <span
        aria-hidden="true"
        className={`h-2 w-2 shrink-0 rounded-full ${
          estado === "disponible" ? "bg-ok" : "border border-muted"
        }`}
      />
      {ESTADO_FICHA[estado]}
    </p>
  );
}
