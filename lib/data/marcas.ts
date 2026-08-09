import type { Categoria, CategoriaId, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";
import { CATEGORIAS } from "@/lib/data/categorias";

/**
 * En instrumentos musicales la marca es una señal de confianza tan fuerte
 * como la categoría: mucha gente busca "Yamaha" antes que "teclado". Esta
 * lista se deriva del catálogo, nunca se hardcodea — agregar un producto de
 * una marca nueva la suma sola, con su conteo y sus categorías al día.
 */
export type Marca = {
  nombre: string;
  /** Para armar rutas o nombres de archivo estables (ej. el día que haya
      logos: /logos/${slug}.svg). No se usa para filtrar: el filtro por
      marca viaja por ?marca=NOMBRE, igual que en la barra de filtros. */
  slug: string;
  cantidad: number;
  /** Categorías donde la marca tiene productos, en el orden de CATEGORIAS. */
  categorias: CategoriaId[];
};

/** Mismo criterio de "sacar acentos" que normalizarTexto en filtros.ts,
    llevado a formato slug: minúsculas, sin acentos, separado por guiones. */
function slugificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(new RegExp("[\\u0300-\\u036f]", "g"), "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function derivarMarcas(
  productos: Producto[] = PRODUCTOS,
  categorias: Categoria[] = CATEGORIAS,
): Marca[] {
  const porNombre = new Map<string, { cantidad: number; categorias: Set<CategoriaId> }>();

  for (const p of productos) {
    const entrada = porNombre.get(p.marca) ?? { cantidad: 0, categorias: new Set() };
    entrada.cantidad += 1;
    entrada.categorias.add(p.categoria);
    porNombre.set(p.marca, entrada);
  }

  return Array.from(porNombre.entries())
    .map(([nombre, { cantidad, categorias: idsMarca }]) => ({
      nombre,
      slug: slugificar(nombre),
      cantidad,
      categorias: categorias.filter((c) => idsMarca.has(c.id)).map((c) => c.id),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

export const MARCAS: Marca[] = derivarMarcas();
