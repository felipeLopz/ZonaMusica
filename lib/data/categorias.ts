import type { Categoria, CategoriaId } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";

/** Conteo real derivado del catálogo: la home muestra "N modelos" y no
    puede mentir ni desactualizarse cuando cambien los productos. */
function contarModelos(id: CategoriaId): number {
  return PRODUCTOS.filter((p) => p.categoria === id).length;
}

export const CATEGORIAS: Categoria[] = [
  {
    id: "guitarras",
    nombre: "Guitarras",
    slug: "guitarras",
    descripcionCorta: "Acústicas, electroacústicas y criollas",
    cantidadModelos: contarModelos("guitarras"),
  },
  {
    id: "efectos",
    nombre: "Efectos y pedaleras",
    slug: "efectos",
    descripcionCorta: "Multiefectos y pedales",
    cantidadModelos: contarModelos("efectos"),
  },
  {
    id: "baterias",
    nombre: "Baterías",
    slug: "baterias",
    descripcionCorta: "Acústicas y electrónicas",
    cantidadModelos: contarModelos("baterias"),
  },
  {
    id: "audio",
    nombre: "Audio y micrófonos",
    slug: "audio",
    descripcionCorta: "Micrófonos y auriculares",
    cantidadModelos: contarModelos("audio"),
  },
  {
    id: "bajos",
    nombre: "Bajos",
    slug: "bajos",
    descripcionCorta: "Eléctricos de 4 y 5 cuerdas",
    cantidadModelos: contarModelos("bajos"),
  },
  {
    id: "teclados",
    nombre: "Teclados",
    slug: "teclados",
    descripcionCorta: "Arrangers y workstations",
    cantidadModelos: contarModelos("teclados"),
  },
];

export function getCategoria(id: string): Categoria | undefined {
  return CATEGORIAS.find((c) => c.id === id);
}
