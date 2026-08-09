import type { Categoria, CategoriaId, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";
import { CATEGORIAS } from "@/lib/data/categorias";
import { MARCAS, type Marca } from "@/lib/data/marcas";
import { normalizarTexto } from "@/lib/catalogo/filtros";

/**
 * Lógica pura de la búsqueda predictiva del catálogo. Sin React: la usa el
 * BuscadorInput (con el índice memoizado vía useMemo) y los tests por
 * igual.
 */

export const MIN_CARACTERES_SUGERENCIA = 2;
export const MAX_SUGERENCIAS_PRODUCTO = 6;

export type Rango = { inicio: number; fin: number };

/**
 * Dónde, dentro de `original`, está la coincidencia con `qNormalizada` —
 * calculado sobre normalizarTexto(original) pero devuelto como índices
 * sobre el texto CON acentos.
 *
 * Por qué esto es válido: normalizarTexto hace NFD + saca las marcas
 * combinantes (U+0300 a U+036F) + minúsculas + trim. Para los textos del
 * catálogo (sin espacios al borde) esa transformación no cambia ni el largo
 * ni el orden de los caracteres — una vocal acentuada compuesta (í, á, ñ...)
 * se descompone en exactamente [letra base + una marca], y al sacar la marca
 * queda de nuevo un solo carácter. Los índices que da indexOf() sobre el
 * texto normalizado caen entonces en la misma posición sobre el texto
 * original. (Ver el test con "Martínez": buscar "tine" sin acento resalta
 * "tíne" CON acento en el original.)
 */
export function rangoCoincidencia(original: string, qNormalizada: string): Rango | null {
  return rangoEnNormalizado(normalizarTexto(original), qNormalizada);
}

/** Misma búsqueda que rangoCoincidencia, pero recibe el haystack YA
    normalizado — para el camino caliente del índice, que no quiere volver
    a normalizar el nombre de cada producto en cada tecla. */
function rangoEnNormalizado(normalizado: string, qNormalizada: string): Rango | null {
  if (!qNormalizada) return null;
  const idx = normalizado.indexOf(qNormalizada);
  return idx === -1 ? null : { inicio: idx, fin: idx + qNormalizada.length };
}

/**
 * Un producto con sus campos ya normalizados una sola vez. Se arma con
 * construirIndice() y se memoiza en el componente: con 500 productos no
 * tiene sentido rehacer el NFD de cada nombre en cada tecla que se tipea.
 */
export type IndiceProducto = {
  producto: Producto;
  nombreNormalizado: string;
  marcaNormalizada: string;
  tagsNormalizados: string[];
};

export function construirIndice(productos: Producto[] = PRODUCTOS): IndiceProducto[] {
  return productos.map((p) => ({
    producto: p,
    nombreNormalizado: normalizarTexto(p.nombre),
    marcaNormalizada: normalizarTexto(p.marca),
    tagsNormalizados: p.tags.map(normalizarTexto),
  }));
}

export type SugerenciaProducto = {
  producto: Producto;
  /** Rango a resaltar en producto.nombre, o null si ahí no matcheó */
  rangoNombre: Rango | null;
  /** Rango a resaltar en producto.marca. Solo se calcula si el nombre no
      matcheó: si ya hay algo que resaltar en el nombre, no hace falta más. */
  rangoMarca: Rango | null;
};

export type SugerenciaEntidad =
  | { tipo: "marca"; etiqueta: "Marca"; nombre: string; slug: string; rango: Rango }
  | {
      tipo: "categoria";
      etiqueta: "Categoría";
      nombre: string;
      id: CategoriaId;
      rango: Rango;
    };

export type ResultadoSugerencias = {
  /** Coincidencias de marca y categoría, para el grupo aparte de arriba */
  entidades: SugerenciaEntidad[];
  productos: SugerenciaProducto[];
  hayResultados: boolean;
};

const SIN_SUGERENCIAS: ResultadoSugerencias = {
  entidades: [],
  productos: [],
  hayResultados: false,
};

/**
 * Arma las sugerencias para `texto`. Por debajo de MIN_CARACTERES_SUGERENCIA
 * no busca nada (evita que dos letras sueltas disparen medio catálogo).
 *
 * `indice` es obligatorio y sin default: fuerza a quien llama a haberlo
 * construido una sola vez (con construirIndice) en vez de reconstruirlo acá
 * adentro en cada búsqueda.
 */
export function buscarSugerencias(
  texto: string,
  indice: IndiceProducto[],
  marcas: Marca[] = MARCAS,
  categorias: Categoria[] = CATEGORIAS,
): ResultadoSugerencias {
  const qNormalizada = normalizarTexto(texto);
  if (qNormalizada.length < MIN_CARACTERES_SUGERENCIA) return SIN_SUGERENCIAS;

  const productos: SugerenciaProducto[] = [];
  for (const item of indice) {
    if (productos.length >= MAX_SUGERENCIAS_PRODUCTO) break;

    const rangoNombre = rangoEnNormalizado(item.nombreNormalizado, qNormalizada);
    const rangoMarca = rangoNombre
      ? null
      : rangoEnNormalizado(item.marcaNormalizada, qNormalizada);
    const matcheaPorTag =
      !rangoNombre &&
      !rangoMarca &&
      item.tagsNormalizados.some((t) => t.includes(qNormalizada));

    if (rangoNombre || rangoMarca || matcheaPorTag) {
      productos.push({ producto: item.producto, rangoNombre, rangoMarca });
    }
  }

  const entidades: SugerenciaEntidad[] = [
    ...marcas.flatMap((m): SugerenciaEntidad[] => {
      const rango = rangoCoincidencia(m.nombre, qNormalizada);
      return rango
        ? [{ tipo: "marca" as const, etiqueta: "Marca" as const, nombre: m.nombre, slug: m.slug, rango }]
        : [];
    }),
    ...categorias.flatMap((c): SugerenciaEntidad[] => {
      const rango = rangoCoincidencia(c.nombre, qNormalizada);
      return rango
        ? [{ tipo: "categoria" as const, etiqueta: "Categoría" as const, nombre: c.nombre, id: c.id, rango }]
        : [];
    }),
  ];

  return {
    entidades,
    productos,
    hayResultados: entidades.length > 0 || productos.length > 0,
  };
}
