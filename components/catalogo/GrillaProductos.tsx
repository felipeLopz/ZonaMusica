"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Producto } from "@/lib/types";

/**
 * claveTransicion identifica la combinación de filtros actual: al cambiar,
 * React remonta la lista (key nueva) y el fade de entrada cubre el
 * reemplazo de contenido sin que se note un salto brusco. No hay reserva
 * de altura porque el grid mantiene la misma cantidad de columnas.
 */
export function GrillaProductos({
  productos,
  claveTransicion,
}: {
  productos: Producto[];
  claveTransicion: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.ul
      key={claveTransicion}
      initial={{ opacity: reduce ? 1 : 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3"
    >
      {productos.map((producto) => (
        <li key={producto.id}>
          <ProductCard producto={producto} />
        </li>
      ))}
    </motion.ul>
  );
}
