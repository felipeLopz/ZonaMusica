import type { CategoriaId, EstadoProducto, Producto } from "@/lib/types";
import { CATEGORIAS } from "@/lib/data/categorias";
import { PRODUCTOS } from "@/lib/data/productos";
import { primerValor as primero, type ParamsEntrada, type CambiosParams } from "@/lib/catalogo/url";
import { formatearPrecioCorto } from "@/lib/formato";
import { ESTADO_CORTO } from "@/lib/producto";

export const ORDEN_IDS = [
  "relevancia",
  "precio-asc",
  "precio-desc",
  "nombre-asc",
  "nuevos",
] as const;

export type OrdenId = (typeof ORDEN_IDS)[number];

const ORDENES_DE_PRECIO: OrdenId[] = ["precio-asc", "precio-desc"];

/** ¿Al menos un producto publica precio? La UI de precio (filtro de rango
    y órdenes asc/desc) se deriva de acá: hoy el comercio no publica
    precios y no se renderiza; el día que se carguen, aparece sola. */
export function hayPrecios(productos: Producto[]): boolean {
  return productos.some((p) => p.precio !== undefined);
}

export const CATALOGO_CON_PRECIOS = hayPrecios(PRODUCTOS);

/** Órdenes que tiene sentido ofrecer en el select. */
export function ordenesDisponibles(conPrecios: boolean): OrdenId[] {
  return conPrecios
    ? [...ORDEN_IDS]
    : ORDEN_IDS.filter((o) => !ORDENES_DE_PRECIO.includes(o));
}

export const ESTADO_IDS: EstadoProducto[] = ["disponible", "a-pedido", "sin-stock"];

export const PRODUCTOS_POR_PAGINA = 24;

export type FiltrosCatalogo = {
  cat: CategoriaId | null;
  marca: string[];
  min: number | null;
  max: number | null;
  estado: EstadoProducto[];
  orden: OrdenId;
  q: string;
  pagina: number;
};

const CATEGORIA_IDS = new Set(CATEGORIAS.map((c) => c.id));
const ESTADO_SET = new Set<string>(ESTADO_IDS);
const ORDEN_SET = new Set<string>(ORDEN_IDS);

function todos(valor: string | string[] | undefined): string[] {
  if (valor === undefined) return [];
  return Array.isArray(valor) ? valor : [valor];
}

/** "09:30" no aplica acá, pero mismo criterio: entero positivo o null. */
function parseEntero(valor: string | undefined): number | null {
  if (!valor) return null;
  const n = Number(valor);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n);
}

/**
 * Convierte searchParams crudos (posible basura: categoría inexistente,
 * min > max, página negativa o no numérica) en un estado de filtros
 * siempre válido. Es la única puerta de entrada de datos externos: el
 * resto del catálogo asume que FiltrosCatalogo ya está sano.
 *
 * Si el catálogo no publica precios, min/max y los órdenes por precio se
 * descartan aunque lleguen por URL: no hay UI que los haya generado.
 */
export function parseFiltros(
  sp: ParamsEntrada,
  conPrecios: boolean = CATALOGO_CON_PRECIOS,
): FiltrosCatalogo {
  const catCruda = primero(sp.cat);
  const cat: CategoriaId | null =
    catCruda && CATEGORIA_IDS.has(catCruda as CategoriaId)
      ? (catCruda as CategoriaId)
      : null;

  const marca = Array.from(
    new Set(todos(sp.marca).map((m) => m.trim()).filter(Boolean)),
  );

  let min = conPrecios ? parseEntero(primero(sp.min)) : null;
  let max = conPrecios ? parseEntero(primero(sp.max)) : null;
  if (min !== null && max !== null && min > max) {
    [min, max] = [max, min];
  }

  const estado = Array.from(
    new Set(todos(sp.estado).filter((e) => ESTADO_SET.has(e))),
  ) as EstadoProducto[];

  const ordenCrudo = primero(sp.orden);
  let orden: OrdenId =
    ordenCrudo && ORDEN_SET.has(ordenCrudo) ? (ordenCrudo as OrdenId) : "relevancia";
  if (!conPrecios && ORDENES_DE_PRECIO.includes(orden)) orden = "relevancia";

  const q = (primero(sp.q) ?? "").trim().slice(0, 80);

  const paginaCruda = primero(sp.pagina);
  const paginaNum = paginaCruda ? Number(paginaCruda) : 1;
  const pagina =
    Number.isFinite(paginaNum) && Number.isInteger(paginaNum) && paginaNum > 0
      ? paginaNum
      : 1;

  return { cat, marca, min, max, estado, orden, q, pagina };
}

/** Quita acentos y normaliza mayúsculas para comparar texto libre. */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(new RegExp("[\\u0300-\\u036f]", "g"), "")
    .toLowerCase()
    .trim();
}

function coincideBusqueda(producto: Producto, qNormalizada: string): boolean {
  if (!qNormalizada) return true;
  const haystack = normalizarTexto(
    [producto.nombre, producto.marca, ...producto.tags].join(" "),
  );
  return haystack.includes(qNormalizada);
}

export function filtrarProductos(
  productos: Producto[],
  filtros: FiltrosCatalogo,
): Producto[] {
  const qNormalizada = normalizarTexto(filtros.q);
  const marcasNormalizadas = new Set(filtros.marca.map(normalizarTexto));

  return productos.filter((p) => {
    if (filtros.cat && p.categoria !== filtros.cat) return false;
    if (marcasNormalizadas.size > 0 && !marcasNormalizadas.has(normalizarTexto(p.marca)))
      return false;
    // Los productos sin precio publicado nunca se filtran por rango:
    // quedan siempre visibles.
    if (p.precio !== undefined) {
      if (filtros.min !== null && p.precio < filtros.min) return false;
      if (filtros.max !== null && p.precio > filtros.max) return false;
    }
    if (filtros.estado.length > 0 && !filtros.estado.includes(p.estado)) return false;
    if (!coincideBusqueda(p, qNormalizada)) return false;
    return true;
  });
}

export function ordenarProductos(
  productos: Producto[],
  orden: OrdenId,
): Producto[] {
  const copia = [...productos];
  // Los productos sin precio van al final en ambos sentidos.
  const asc = (p: Producto) => p.precio ?? Infinity;
  const desc = (p: Producto) => p.precio ?? -Infinity;
  switch (orden) {
    case "precio-asc":
      return copia.sort((a, b) => asc(a) - asc(b));
    case "precio-desc":
      return copia.sort((a, b) => desc(b) - desc(a));
    case "nombre-asc":
      return copia.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    case "nuevos":
      // Sin fecha de alta en el modelo: los tageados "nuevo-ingreso"
      // primero, conservando el resto en su orden de catálogo.
      return copia.sort(
        (a, b) =>
          Number(b.tags.includes("nuevo-ingreso")) -
          Number(a.tags.includes("nuevo-ingreso")),
      );
    case "relevancia":
    default:
      return copia;
  }
}

export type PaginaResultado<T> = {
  items: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
};

export function paginar<T>(
  items: T[],
  pagina: number,
  porPagina: number = PRODUCTOS_POR_PAGINA,
): PaginaResultado<T> {
  const total = items.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const paginaSana = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaSana - 1) * porPagina;

  return {
    items: items.slice(inicio, inicio + porPagina),
    pagina: paginaSana,
    totalPaginas,
    total,
  };
}

export type MarcaFacet = { marca: string; cantidad: number };

/**
 * Marcas disponibles con su conteo, acotadas a la categoría activa (si hay
 * una) pero sin descontar el resto de los filtros: así el checkbox de una
 * marca no desaparece ni queda en 0 apenas se la selecciona.
 */
export function marcasDisponibles(
  productos: Producto[],
  cat: CategoriaId | null,
): MarcaFacet[] {
  const base = cat ? productos.filter((p) => p.categoria === cat) : productos;
  const conteo = new Map<string, number>();
  for (const p of base) {
    conteo.set(p.marca, (conteo.get(p.marca) ?? 0) + 1);
  }
  return Array.from(conteo.entries())
    .map(([marca, cantidad]) => ({ marca, cantidad }))
    .sort((a, b) => a.marca.localeCompare(b.marca, "es"));
}

export function hayFiltrosActivos(f: FiltrosCatalogo): boolean {
  return Boolean(
    f.cat || f.marca.length || f.min !== null || f.max !== null ||
    f.estado.length || f.q,
  );
}

/** Para el badge de "N filtros" del botón mobile. La categoría cuenta como
    un filtro más, igual que en hayFiltrosActivos. */
export function contarFiltrosActivos(f: FiltrosCatalogo): number {
  return (
    (f.cat ? 1 : 0) +
    f.marca.length +
    (f.min !== null || f.max !== null ? 1 : 0) +
    f.estado.length +
    (f.q ? 1 : 0)
  );
}

/**
 * Serializa el estado YA VALIDADO de vuelta a URLSearchParams, omitiendo
 * valores por defecto (orden relevancia, página 1). Es la base que usan
 * los Server Components para construir sus <a href>: a diferencia de los
 * searchParams crudos, nunca arrastra basura (categoría inexistente,
 * página no numérica, etc.) de una URL pegada a mano.
 */
export function filtrosAParams(f: FiltrosCatalogo): URLSearchParams {
  const params = new URLSearchParams();
  if (f.cat) params.set("cat", f.cat);
  for (const m of f.marca) params.append("marca", m);
  if (f.min !== null) params.set("min", String(f.min));
  if (f.max !== null) params.set("max", String(f.max));
  for (const e of f.estado) params.append("estado", e);
  if (f.orden !== "relevancia") params.set("orden", f.orden);
  if (f.q) params.set("q", f.q);
  if (f.pagina !== 1) params.set("pagina", String(f.pagina));
  return params;
}

export type ChipFiltro = { key: string; label: string; quitar: CambiosParams };

/** Traduce el estado de filtros a chips removibles individualmente para el
    encabezado del catálogo. El orden es el mismo en que aparecen los
    grupos en la barra lateral. */
export function chipsDeFiltros(filtros: FiltrosCatalogo): ChipFiltro[] {
  const chips: ChipFiltro[] = [];

  if (filtros.cat) {
    const cat = CATEGORIAS.find((c) => c.id === filtros.cat);
    if (cat) chips.push({ key: "cat", label: cat.nombre, quitar: { cat: null } });
  }

  for (const m of filtros.marca) {
    chips.push({
      key: `marca-${m}`,
      label: m,
      quitar: { marca: filtros.marca.filter((x) => x !== m) },
    });
  }

  if (filtros.min !== null || filtros.max !== null) {
    const label =
      filtros.min !== null && filtros.max !== null
        ? `${formatearPrecioCorto(filtros.min)} – ${formatearPrecioCorto(filtros.max)}`
        : filtros.min !== null
          ? `Desde ${formatearPrecioCorto(filtros.min)}`
          : `Hasta ${formatearPrecioCorto(filtros.max as number)}`;
    chips.push({ key: "precio", label, quitar: { min: null, max: null } });
  }

  for (const e of filtros.estado) {
    chips.push({
      key: `estado-${e}`,
      label: ESTADO_CORTO[e],
      quitar: { estado: filtros.estado.filter((x) => x !== e) },
    });
  }

  if (filtros.q) {
    chips.push({ key: "q", label: `"${filtros.q}"`, quitar: { q: null } });
  }

  return chips;
}
