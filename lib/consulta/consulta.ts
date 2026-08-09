import type { Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";

/**
 * Estado de la lista de consulta, como funciones puras.
 *
 * NO es un carrito: no hay pago en ningún momento. Es una lista que la
 * persona arma y le manda al comercio por WhatsApp en un solo mensaje. Los
 * textos visibles dicen "consulta" en todos lados justamente para no
 * prometer un checkout que no existe.
 *
 * El contexto de React solo guarda el resultado y dispara efectos (aviso,
 * localStorage): las reglas viven acá, testeadas sin montar componentes.
 */

/** Tope de productos DISTINTOS. Más que esto y el mensaje de WhatsApp se
    vuelve ilegible, además de arrimarse al límite de largo de la URL. */
export const MAX_CONSULTA = 15;

/** Tope por producto. No es una regla de negocio: es un cinturón contra
    valores absurdos que lleguen de localStorage manipulado. */
export const MAX_CANTIDAD = 99;

export const MSJ_LIMITE = `Podés consultar hasta ${MAX_CONSULTA} productos`;

/** Lo que se persiste: slug y cantidad, nunca el producto entero. Si el
    catálogo cambia, lo guardado no queda viejo — se resuelve al leer. */
export type ItemConsulta = {
  slug: string;
  cantidad: number;
};

/** Un item ya resuelto contra el catálogo, listo para mostrar o mandar. */
export type LineaConsulta = {
  producto: Producto;
  cantidad: number;
};

export type ResultadoAgregar =
  | { tipo: "agregado"; items: ItemConsulta[] }
  /** Ya estaba en la lista: se le sumó cantidad */
  | { tipo: "sumado"; items: ItemConsulta[] }
  /** No entra: se devuelve la lista intacta */
  | { tipo: "limite"; items: ItemConsulta[]; mensaje: string };

export function estaEnConsulta(items: ItemConsulta[], slug: string): boolean {
  return items.some((i) => i.slug === slug);
}

function acotarCantidad(cantidad: number): number {
  if (!Number.isFinite(cantidad)) return 1;
  return Math.min(MAX_CANTIDAD, Math.max(1, Math.round(cantidad)));
}

export function agregar(
  items: ItemConsulta[],
  slug: string,
  cantidad = 1,
): ResultadoAgregar {
  const suma = acotarCantidad(cantidad);
  const existente = items.find((i) => i.slug === slug);

  if (existente) {
    return {
      tipo: "sumado",
      items: items.map((i) =>
        i.slug === slug ? { ...i, cantidad: acotarCantidad(i.cantidad + suma) } : i,
      ),
    };
  }

  // El tope cuenta productos distintos, no unidades: sumar más unidades de
  // algo que ya está en la lista nunca se bloquea.
  if (items.length >= MAX_CONSULTA) {
    return { tipo: "limite", items, mensaje: MSJ_LIMITE };
  }

  return { tipo: "agregado", items: [...items, { slug, cantidad: suma }] };
}

export function quitar(items: ItemConsulta[], slug: string): ItemConsulta[] {
  return items.filter((i) => i.slug !== slug);
}

/** Bajar a 0 o menos equivale a quitarlo: es lo que espera quien aprieta el
    "−" hasta el fondo. */
export function cambiarCantidad(
  items: ItemConsulta[],
  slug: string,
  cantidad: number,
): ItemConsulta[] {
  if (!Number.isFinite(cantidad) || cantidad < 1) return quitar(items, slug);
  return items.map((i) =>
    i.slug === slug ? { ...i, cantidad: acotarCantidad(cantidad) } : i,
  );
}

export const CONSULTA_VACIA: ItemConsulta[] = [];

/**
 * Normaliza lo que venga de localStorage. Es la única puerta de entrada de
 * datos externos: puede traer basura de una versión anterior del sitio, de
 * un catálogo viejo o de alguien editando el storage a mano.
 *
 * Descarta lo que no sea objeto con slug string, los slugs que ya no están
 * en el catálogo, los duplicados, y recorta al tope.
 */
export function sanearConsulta(
  crudo: unknown,
  universo: Producto[] = PRODUCTOS,
): ItemConsulta[] {
  if (!Array.isArray(crudo)) return CONSULTA_VACIA;

  const items: ItemConsulta[] = [];
  const vistos = new Set<string>();

  for (const entrada of crudo) {
    if (typeof entrada !== "object" || entrada === null) continue;

    const { slug, cantidad } = entrada as { slug?: unknown; cantidad?: unknown };
    if (typeof slug !== "string" || vistos.has(slug)) continue;
    if (!universo.some((p) => p.slug === slug)) continue;

    vistos.add(slug);
    items.push({
      slug,
      cantidad: acotarCantidad(typeof cantidad === "number" ? cantidad : 1),
    });

    if (items.length >= MAX_CONSULTA) break;
  }

  return items;
}

/** Items → productos resueltos, en el orden en que se agregaron. Los slugs
    que ya no existan se ignoran (mismo criterio que sanearConsulta). */
export function resolverLineas(
  items: ItemConsulta[],
  universo: Producto[] = PRODUCTOS,
): LineaConsulta[] {
  return items
    .map((item) => {
      const producto = universo.find((p) => p.slug === item.slug);
      return producto ? { producto, cantidad: item.cantidad } : null;
    })
    .filter((l): l is LineaConsulta => l !== null);
}
