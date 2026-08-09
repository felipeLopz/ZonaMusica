import type { EstadoProducto, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";

export function getProductoPorSlug(slug: string): Producto | undefined {
  return PRODUCTOS.find((p) => p.slug === slug);
}

/* ============ FOTO ============ */

/** true si `producto` tiene al menos una foto real (no el placeholder de
    ícono). Las fotos de referencia provisorias viven en /productos-ref/ —
    ver el comentario grande al principio de lib/data/productos.ts. Un
    producto sin foto real sigue apuntando al viejo placeholder
    "/productos/<slug>.jpg", que nunca existió como archivo. */
export function tieneFotoReal(producto: Producto): boolean {
  return producto.imagenes[0]?.startsWith("/productos-ref/") ?? false;
}

/* ============ ESTADO ============
   Fuente única de los textos de estado. La etiqueta corta va en los badges
   de tarjeta y en los chips de filtro; la larga, en la ficha. Que digan lo
   mismo en los dos lugares es un requisito explícito de la auditoría. */

export const ESTADO_CORTO: Record<EstadoProducto, string> = {
  disponible: "Disponible",
  "a-pedido": "A pedido",
  "sin-stock": "Sin stock",
};

export const ESTADO_FICHA: Record<EstadoProducto, string> = {
  disponible: "Disponible en el local",
  "a-pedido": "A pedido · consultá plazo de entrega",
  "sin-stock": "Sin stock por ahora · avisanos y te lo buscamos",
};

/** availability de schema.org. Ningún estado apaga la venta: "sin stock"
    mapea a OutOfStock pero el CTA sigue activo, porque en este rubro
    significa "hay que hablar", no "no vendemos". */
export const ESTADO_SCHEMA: Record<EstadoProducto, string> = {
  disponible: "https://schema.org/InStock",
  "a-pedido": "https://schema.org/PreOrder",
  "sin-stock": "https://schema.org/OutOfStock",
};

/* ============ PRECIO ============ */

/** Porcentaje de descuento redondeado, o null si no aplica. Sin precio
    publicado no hay descuento que mostrar. */
export function descuentoPorcentaje(producto: Producto): number | null {
  const { precio, precioAnterior } = producto;
  if (precio === undefined || !precioAnterior || precioAnterior <= precio)
    return null;
  return Math.round(((precioAnterior - precio) / precioAnterior) * 100);
}

/* ============ RELACIONADOS ============ */

/**
 * Hasta `cantidad` productos para el pie de la ficha. Primero los de la
 * misma categoría; si no alcanzan, completa con productos de otras
 * categorías que compartan al menos un tag. Nunca incluye el actual.
 */
export function productosRelacionados(
  producto: Producto,
  cantidad = 4,
  universo: Producto[] = PRODUCTOS,
): Producto[] {
  const otros = universo.filter((p) => p.id !== producto.id);

  const mismaCategoria = otros.filter((p) => p.categoria === producto.categoria);
  if (mismaCategoria.length >= cantidad) return mismaCategoria.slice(0, cantidad);

  const yaElegidos = new Set(mismaCategoria.map((p) => p.id));
  const porTag = otros.filter(
    (p) => !yaElegidos.has(p.id) && p.tags.some((t) => producto.tags.includes(t)),
  );

  const resultado = [...mismaCategoria, ...porTag];
  if (resultado.length >= cantidad) return resultado.slice(0, cantidad);

  // Última red: primero destacados, después cualquier otro. Rellenar solo
  // con destacados dejaba la grilla en 3 cuando el producto actual era él
  // mismo un destacado sin categoría ni tags que lo acompañaran.
  const elegidos = new Set(resultado.map((p) => p.id));
  const resto = otros.filter((p) => !elegidos.has(p.id));
  const relleno = [
    ...resto.filter((p) => p.destacado),
    ...resto.filter((p) => !p.destacado),
  ];

  return [...resultado, ...relleno].slice(0, cantidad);
}
