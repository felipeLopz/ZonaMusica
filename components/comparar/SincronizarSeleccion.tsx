"use client";

import { useEffect } from "react";
import { useComparar } from "@/components/comparar/CompararProvider";

/**
 * Vuelca los slugs de un enlace compartido en la selección de la sesión.
 *
 * Sin esto, quien abre por WhatsApp una comparación ya armada ve la tabla
 * pero la barra flotante vacía: no podría sacar un producto ni seguir
 * comparando desde el catálogo. La página es la fuente de verdad al entrar.
 */
export function SincronizarSeleccion({ slugs }: { slugs: string[] }) {
  const { sincronizar } = useComparar();
  const clave = slugs.join(",");

  useEffect(() => {
    sincronizar(clave ? clave.split(",") : []);
  }, [clave, sincronizar]);

  return null;
}
