import type { CategoriaId, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";
import { FRASES_POR_TAG, PUNTOS_POR_ESTADO, TAGS_POR_NIVEL, TAGS_POR_USO } from "@/lib/guia/tags";
import type { Nivel, Uso } from "@/lib/guia/preguntas";

/**
 * Motor de puntaje de la guía. Función pura: recibe categoría + nivel + uso
 * + el catálogo, devuelve hasta 3 productos ordenados con su puntaje. Nada
 * de árboles de if — cada regla es una suma independiente.
 *
 * Puntaje de un producto:
 *   categoría coincide con el paso 1  → +10 (si no coincide, el producto ni
 *                                        entra al cálculo — queda descartado)
 *   cada tag que matchea el nivel     → +3
 *   cada tag que matchea el uso       → +3
 *   destacado                         → +1 (desempate suave)
 *   estado disponible / a-pedido / sin-stock → +2 / 0 / −5
 */

/** El máximo puntaje que da SOLO la categoría (sin nivel, uso, destacado ni
    estado disponible). Si el mejor producto no supera esto, no matcheó
    nada más que la categoría: no hay base para una recomendación segura. */
export const PUNTAJE_SOLO_CATEGORIA = 10;

export type PuntuacionProducto = {
  producto: Producto;
  puntaje: number;
  /** Unión de los tags de nivel y de uso que efectivamente sumaron, para
      poder explicar el "por qué" sin texto genérico. */
  tagsQueSumaron: string[];
};

/**
 * Puntúa un producto contra una categoría, un nivel y un uso ya resueltos a
 * sus tags. Devuelve null si la categoría no coincide — "sin esto queda
 * descartado", no es un producto con puntaje bajo, es un producto que ni
 * se considera.
 */
export function puntuarProducto(
  producto: Producto,
  categoria: CategoriaId,
  tagsNivel: readonly string[],
  tagsUso: readonly string[],
): PuntuacionProducto | null {
  if (producto.categoria !== categoria) return null;

  const tagsPorNivel = producto.tags.filter((t) => tagsNivel.includes(t));
  const tagsPorUso = producto.tags.filter((t) => tagsUso.includes(t));

  const puntaje =
    PUNTAJE_SOLO_CATEGORIA +
    tagsPorNivel.length * 3 +
    tagsPorUso.length * 3 +
    (producto.destacado ? 1 : 0) +
    PUNTOS_POR_ESTADO[producto.estado];

  return {
    producto,
    puntaje,
    // Set para no repetir un tag que matcheó las dos tablas a la vez.
    tagsQueSumaron: Array.from(new Set([...tagsPorNivel, ...tagsPorUso])),
  };
}

export type ResultadoGuia = {
  categoria: CategoriaId;
  /** Hasta 3, de mayor a menor puntaje. Puede tener menos si la categoría
      tiene menos de 3 productos — nunca se completa con otra categoría. */
  recomendados: PuntuacionProducto[];
  /** Cuántos productos tiene la categoría en total (no solo los que entraron
      en `recomendados`), para poder avisar "solo tenemos N en esta categoría". */
  totalEnCategoria: number;
  /** true si el de mayor puntaje matcheó algo más que la categoría. Si es
      false, no hay que forzar la recomendación como si fuera segura. */
  esRecomendacionSolida: boolean;
};

export function recomendar(
  categoria: CategoriaId,
  nivel: Nivel,
  uso: Uso,
  productos: Producto[] = PRODUCTOS,
): ResultadoGuia {
  const enCategoria = productos.filter((p) => p.categoria === categoria);
  const tagsNivel = TAGS_POR_NIVEL[nivel];
  const tagsUso = TAGS_POR_USO[uso];

  const puntuados = enCategoria
    .map((p) => puntuarProducto(p, categoria, tagsNivel, tagsUso))
    .filter((p): p is PuntuacionProducto => p !== null)
    // Orden estable: a igual puntaje, gana el que aparece primero en el
    // catálogo — mismo criterio que ordenarProductos("relevancia").
    .sort((a, b) => b.puntaje - a.puntaje);

  const recomendados = puntuados.slice(0, 3);

  return {
    categoria,
    recomendados,
    totalEnCategoria: enCategoria.length,
    esRecomendacionSolida:
      recomendados.length > 0 && recomendados[0].puntaje > PUNTAJE_SOLO_CATEGORIA,
  };
}

/**
 * La línea de "por qué te lo recomendamos": une hasta dos frases de las que
 * efectivamente sumaron puntaje. Si el producto no matcheó ningún tag (solo
 * llegó por categoría + estado/destacado), cae a una frase derivada de eso
 * — nunca a un "buena opción" sin sustento.
 */
export function motivoRecomendacion(p: PuntuacionProducto): string {
  const frases = p.tagsQueSumaron.map((t) => FRASES_POR_TAG[t]).filter((f): f is string => Boolean(f));

  let texto: string;
  if (frases.length > 0) {
    const elegidas = frases.slice(0, 2);
    texto = elegidas.length === 2 ? `${elegidas[0]} y ${elegidas[1]}` : elegidas[0];
  } else if (p.producto.estado === "disponible") {
    texto = "está disponible en el local ahora mismo";
  } else if (p.producto.destacado) {
    texto = "es uno de los productos que más recomendamos de la categoría";
  } else {
    texto = "es una opción dentro de lo que tenemos en esta categoría";
  }

  return texto.charAt(0).toUpperCase() + texto.slice(1) + ".";
}
