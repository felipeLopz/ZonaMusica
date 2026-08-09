"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { construirHref, type CambiosParams } from "@/lib/catalogo/url";

export type MetodoHistorial = "push" | "replace";

/**
 * Único punto donde los controles de filtro tocan la URL. Lee el estado
 * actual con useSearchParams (que Next mantiene sincronizado con la barra
 * de direcciones, incluido el botón atrás).
 *
 * El método de historial lo define cada control según qué tipo de filtro
 * es, no este hook:
 * - push: filtros discretos (marca, estado, orden) — acciones puntuales,
 *   cada una merece su propia entrada, como hacer clic en un enlace.
 * - replace: filtros continuos (búsqueda, precio) — disparan con debounce
 *   mientras se tipea; con push apilarían una entrada por cada pausa de
 *   tipeo en vez de una por búsqueda.
 */
export function useFiltrosUrl(metodo: MetodoHistorial) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const actualizar = useCallback(
    (cambios: CambiosParams) => {
      const href = construirHref(pathname, searchParams, cambios);
      router[metodo](href, { scroll: false });
    },
    [router, pathname, searchParams, metodo],
  );

  return { searchParams, actualizar };
}
