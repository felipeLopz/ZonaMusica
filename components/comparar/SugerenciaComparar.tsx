"use client";

import { useComparar } from "@/components/comparar/CompararProvider";
import { MAX_COMPARAR } from "@/lib/comparar/comparar";

/**
 * Enganche en el catálogo: avisa que el comparador existe justo cuando
 * puede servir (categoría filtrada y al menos dos modelos).
 *
 * Desaparece apenas hay algo seleccionado: ahí la barra flotante ya está
 * explicando lo mismo y repetirlo sería ruido.
 */
export function SugerenciaComparar() {
  const { seleccion, hidratado } = useComparar();
  if (!hidratado || seleccion.slugs.length > 0) return null;

  return (
    <p className="type-data mb-6 border border-line bg-surface px-4 py-3 text-muted">
      Compará hasta {MAX_COMPARAR} modelos de esta categoría
    </p>
  );
}
