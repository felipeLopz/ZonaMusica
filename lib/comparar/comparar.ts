import type { CategoriaId, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";
import { primerValor, type ParamsEntrada } from "@/lib/catalogo/url";
import { formatearPrecio } from "@/lib/formato";
import { ESTADO_CORTO } from "@/lib/producto";

/**
 * Lógica pura del comparador. Sin React y sin DOM: la usan por igual el
 * Server Component de /comparar (para armar la tabla) y el contexto de
 * cliente (para validar la selección).
 *
 * Regla de negocio central: se comparan de 2 a 3 productos de UNA misma
 * categoría. Comparar una guitarra contra una batería no tiene specs en
 * común y no le sirve a nadie.
 */

export const MAX_COMPARAR = 3;
export const MIN_COMPARAR = 2;

export const PARAM_PRODUCTOS = "p";
export const PARAM_DIFERENCIAS = "dif";

export const RUTA_COMPARAR = "/comparar";

/* ============ SLUGS DE LA URL ============ */

/**
 * "?p=slug1,slug2" → ["slug1", "slug2"]. Descarta vacíos y duplicados
 * conservando el orden: el orden de la URL es el orden de las columnas, y
 * es lo que el vendedor arma cuando manda el enlace por WhatsApp.
 */
export function slugsDeParam(valor: string | string[] | undefined): string[] {
  const crudo = primerValor(valor);
  if (!crudo) return [];

  const vistos = new Set<string>();
  const slugs: string[] = [];
  for (const parte of crudo.split(",")) {
    const slug = parte.trim();
    if (!slug || vistos.has(slug)) continue;
    vistos.add(slug);
    slugs.push(slug);
  }
  return slugs;
}

export type DescartesComparar = {
  /** Slugs que no existen en el catálogo (producto dado de baja, link viejo) */
  inexistentes: string[];
  /** Slugs válidos pero de otra categoría que la del primero */
  otraCategoria: string[];
  /** Slugs válidos que sobraban del máximo de 3 */
  excedentes: string[];
};

export type ResolucionComparar = {
  productos: Producto[];
  categoria: CategoriaId | null;
  descartes: DescartesComparar;
  huboDescartes: boolean;
};

/**
 * Resuelve una lista de slugs a productos comparables, en un solo lugar
 * para las dos puertas de entrada (la URL y el sessionStorage). Nunca
 * falla: descarta lo que no sirve y deja registro de por qué, para que la
 * página pueda explicarlo en vez de mostrar una pantalla vacía.
 *
 * La categoría la fija el PRIMER slug válido: es el producto desde el que
 * se armó la comparación, así que es el que manda.
 */
export function resolverSlugs(
  slugs: string[],
  universo: Producto[] = PRODUCTOS,
): ResolucionComparar {
  const descartes: DescartesComparar = {
    inexistentes: [],
    otraCategoria: [],
    excedentes: [],
  };
  const productos: Producto[] = [];
  const vistos = new Set<string>();
  let categoria: CategoriaId | null = null;

  for (const slug of slugs) {
    if (vistos.has(slug)) continue;
    vistos.add(slug);

    const producto = universo.find((p) => p.slug === slug);
    if (!producto) {
      descartes.inexistentes.push(slug);
      continue;
    }
    if (categoria === null) categoria = producto.categoria;
    if (producto.categoria !== categoria) {
      descartes.otraCategoria.push(slug);
      continue;
    }
    if (productos.length >= MAX_COMPARAR) {
      descartes.excedentes.push(slug);
      continue;
    }
    productos.push(producto);
  }

  return {
    productos,
    categoria: productos.length > 0 ? categoria : null,
    descartes,
    huboDescartes:
      descartes.inexistentes.length > 0 ||
      descartes.otraCategoria.length > 0 ||
      descartes.excedentes.length > 0,
  };
}

/** searchParams crudos de /comparar → productos comparables. */
export function parseComparar(
  sp: ParamsEntrada,
  universo: Producto[] = PRODUCTOS,
): ResolucionComparar {
  return resolverSlugs(slugsDeParam(sp[PARAM_PRODUCTOS]), universo);
}

export function parseSoloDiferencias(sp: ParamsEntrada): boolean {
  return primerValor(sp[PARAM_DIFERENCIAS]) === "1";
}

/**
 * El enlace compartible. Las comas van sin escapar a propósito: este link
 * se pega en un chat de WhatsApp y "%2C" lo vuelve ilegible.
 */
export function hrefComparar(slugs: string[], soloDiferencias = false): string {
  if (slugs.length === 0) return RUTA_COMPARAR;
  const p = slugs.map(encodeURIComponent).join(",");
  const dif = soloDiferencias ? `&${PARAM_DIFERENCIAS}=1` : "";
  return `${RUTA_COMPARAR}?${PARAM_PRODUCTOS}=${p}${dif}`;
}

/* ============ FILAS DE LA TABLA ============ */

/** null = ese producto no declara esa característica; se muestra "—". */
export type ValorFila = string | null;

export type FilaComparacion = {
  /** Nombre de la característica: es el <th scope="row"> de la fila */
  clave: string;
  /** Un valor por producto, en el mismo orden que las columnas */
  valores: ValorFila[];
  /** Todos los productos coinciden: la fila no aporta a la decisión */
  iguales: boolean;
};

/**
 * Unión de las claves de specs de todos los productos.
 *
 * El orden es el del primer producto y las claves que solo tienen los
 * demás se agregan al final, en el orden en que aparecen. Así la ficha del
 * producto desde el que se armó la comparación se lee igual que siempre y
 * lo que suman los otros queda abajo, en vez de intercalarse.
 */
export function unionDeSpecs(productos: Producto[]): string[] {
  const claves: string[] = [];
  const vistas = new Set<string>();

  for (const producto of productos) {
    for (const clave of Object.keys(producto.specs)) {
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      claves.push(clave);
    }
  }

  return claves;
}

/** Comparación exacta: en specs escritas a mano, "Caoba" y "caoba" son
    datos distintos y no corresponde que el comparador decida que son lo
    mismo. Un ausente (null) nunca es igual a un valor. */
export function sonIguales(valores: ValorFila[]): boolean {
  return valores.every((valor) => valor === valores[0]);
}

function fila(clave: string, valores: ValorFila[]): FilaComparacion {
  return { clave, valores, iguales: sonIguales(valores) };
}

/** Marca, precio y estado: los datos que tiene todo producto, comparados
    con el mismo mecanismo que las specs para que resaltar diferencias
    funcione igual en toda la tabla. */
export function filasGenerales(productos: Producto[]): FilaComparacion[] {
  return [
    fila(
      "Marca",
      productos.map((p) => p.marca),
    ),
    fila(
      "Precio",
      productos.map((p) =>
        p.precio !== undefined ? formatearPrecio(p.precio) : "Consultar precio",
      ),
    ),
    fila(
      "Estado",
      productos.map((p) => ESTADO_CORTO[p.estado]),
    ),
  ];
}

export function filasDeSpecs(productos: Producto[]): FilaComparacion[] {
  return unionDeSpecs(productos).map((clave) =>
    fila(
      clave,
      productos.map((p) => p.specs[clave] ?? null),
    ),
  );
}

export function filasComparacion(productos: Producto[]): FilaComparacion[] {
  return [...filasGenerales(productos), ...filasDeSpecs(productos)];
}

export function contarDiferencias(filas: FilaComparacion[]): number {
  return filas.filter((f) => !f.iguales).length;
}
