import type { CategoriaId, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";
import { MAX_COMPARAR, resolverSlugs } from "@/lib/comparar/comparar";

/**
 * Estado de la selección del comparador, como funciones puras.
 *
 * El contexto de React solo guarda el resultado y dispara efectos (avisos,
 * diálogo de confirmación, sessionStorage): todas las reglas de qué se
 * puede agregar y qué no viven acá, testeadas sin montar componentes.
 */

export type Seleccion = {
  slugs: string[];
  /** La categoría que fijó el primer producto agregado. null si está vacía. */
  categoria: CategoriaId | null;
};

export const SELECCION_VACIA: Seleccion = { slugs: [], categoria: null };

export const MSJ_LIMITE = `Podés comparar hasta ${MAX_COMPARAR}`;

/**
 * Resultado de intentar alternar un producto. Los casos que NO proceden
 * ("limite" y "otra-categoria") devuelven la selección tal cual estaba: la
 * decisión de reemplazarla es del usuario, nunca del código.
 */
export type ResultadoAlternar =
  | { tipo: "agregado"; seleccion: Seleccion }
  | { tipo: "quitado"; seleccion: Seleccion }
  | { tipo: "limite"; seleccion: Seleccion; mensaje: string }
  | { tipo: "otra-categoria"; seleccion: Seleccion; producto: Producto };

export function estaSeleccionado(seleccion: Seleccion, slug: string): boolean {
  return seleccion.slugs.includes(slug);
}

export function alternar(
  seleccion: Seleccion,
  producto: Producto,
): ResultadoAlternar {
  if (estaSeleccionado(seleccion, producto.slug)) {
    return { tipo: "quitado", seleccion: quitar(seleccion, producto.slug) };
  }

  // El choque de categoría se evalúa antes que el límite: si hay que
  // vaciar y empezar de nuevo, cuántos había dejó de importar.
  if (seleccion.categoria !== null && producto.categoria !== seleccion.categoria) {
    return { tipo: "otra-categoria", seleccion, producto };
  }

  if (seleccion.slugs.length >= MAX_COMPARAR) {
    return { tipo: "limite", seleccion, mensaje: MSJ_LIMITE };
  }

  return {
    tipo: "agregado",
    seleccion: {
      slugs: [...seleccion.slugs, producto.slug],
      categoria: producto.categoria,
    },
  };
}

export function quitar(seleccion: Seleccion, slug: string): Seleccion {
  const slugs = seleccion.slugs.filter((s) => s !== slug);
  // Vaciar libera la categoría: la próxima selección puede ser de cualquiera.
  return { slugs, categoria: slugs.length > 0 ? seleccion.categoria : null };
}

/** Lo que pasa cuando el usuario confirma cambiar de categoría. */
export function reemplazarPor(producto: Producto): Seleccion {
  return { slugs: [producto.slug], categoria: producto.categoria };
}

/**
 * Normaliza slugs de origen externo (sessionStorage de una visita anterior
 * en la misma pestaña, o el enlace compartido que se abre directo en
 * /comparar) con las mismas reglas que la URL: sin duplicados, sin
 * inexistentes, una sola categoría y como mucho 3.
 */
export function sanearSeleccion(
  slugs: unknown,
  universo: Producto[] = PRODUCTOS,
): Seleccion {
  if (!Array.isArray(slugs)) return SELECCION_VACIA;

  const soloStrings = slugs.filter((s): s is string => typeof s === "string");
  const { productos, categoria } = resolverSlugs(soloStrings, universo);

  return { slugs: productos.map((p) => p.slug), categoria };
}
