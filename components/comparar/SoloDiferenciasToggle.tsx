"use client";

import { useRouter } from "next/navigation";
import { hrefComparar } from "@/lib/comparar/comparar";

/**
 * Interruptor "Ver solo diferencias". El estado vive en la URL (?dif=1)
 * para que la vista filtrada también se pueda compartir por WhatsApp.
 *
 * Reescribe la URL con hrefComparar y no mezclando searchParams: así la
 * coma que separa los slugs sigue sin escapar después de tocar el
 * interruptor, y el enlace que se copia queda legible en el chat.
 *
 * Usa replace y no push: es un modo de ver la misma comparación, no un
 * destino nuevo. Con push, "atrás" alternaría el interruptor en vez de
 * volver al catálogo.
 */
export function SoloDiferenciasToggle({
  slugs,
  activo,
}: {
  slugs: string[];
  activo: boolean;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={() => router.replace(hrefComparar(slugs, !activo), { scroll: false })}
      className="type-data flex items-center gap-3 text-ink"
    >
      <span
        aria-hidden="true"
        className={`flex h-5 w-9 shrink-0 items-center border p-[2px] transition-colors duration-200 motion-reduce:transition-none ${
          activo ? "border-ink bg-ink" : "border-muted bg-transparent"
        }`}
      >
        <span
          className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${
            activo ? "translate-x-4 bg-bg" : "translate-x-0 bg-muted"
          }`}
        />
      </span>
      Ver solo diferencias
    </button>
  );
}
