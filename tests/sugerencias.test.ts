import { describe, expect, it } from "vitest";
import type { Categoria, Producto } from "@/lib/types";
import type { Marca } from "@/lib/data/marcas";
import { normalizarTexto } from "@/lib/catalogo/filtros";
import {
  buscarSugerencias,
  construirIndice,
  MAX_SUGERENCIAS_PRODUCTO,
  rangoCoincidencia,
} from "@/lib/catalogo/sugerencias";

function producto(over: Partial<Producto> & { slug: string }): Producto {
  return {
    id: over.slug,
    nombre: over.slug,
    marca: "Takamine",
    categoria: "guitarras",
    imagenes: [],
    descripcionCorta: "",
    descripcion: "",
    specs: {},
    estado: "disponible",
    destacado: false,
    tags: [],
    ...over,
  };
}

const CATEGORIAS: Categoria[] = [
  { id: "guitarras", nombre: "Guitarras", slug: "guitarras", descripcionCorta: "", cantidadModelos: 0 },
  { id: "efectos", nombre: "Efectos y pedaleras", slug: "efectos", descripcionCorta: "", cantidadModelos: 0 },
];

const MARCAS: Marca[] = [
  { nombre: "Takamine", slug: "takamine", cantidad: 2, categorias: ["guitarras"] },
  { nombre: "NUX", slug: "nux", cantidad: 1, categorias: ["efectos"] },
];

const GUITARRA = producto({
  slug: "gln12e",
  nombre: "Takamine GLN12E NS",
  marca: "Takamine",
  categoria: "guitarras",
  tags: ["electroacustica"],
});

const PEDAL = producto({
  slug: "mg30",
  nombre: "MG-30",
  marca: "NUX",
  categoria: "efectos",
  tags: ["pedalera", "multiefectos"],
});

// Nombre ni marca contienen "exclu": solo matchea por tag.
const POR_TAG = producto({
  slug: "sorpresa",
  nombre: "Modelo Reservado",
  marca: "Otra",
  tags: ["exclusivo"],
});

const CON_ACENTO = producto({
  slug: "martinez",
  nombre: "Serie Martínez Deluxe",
  marca: "Otra",
});

const SIN_ACENTO = producto({
  slug: "camaron",
  nombre: "Modelo Camaron",
  marca: "Otra",
});

const UNIVERSO = [GUITARRA, PEDAL, POR_TAG, CON_ACENTO, SIN_ACENTO];
const INDICE = construirIndice(UNIVERSO);

/* ============ rangoCoincidencia: los índices de resaltado ============ */

describe("rangoCoincidencia", () => {
  it("encuentra la palabra completa y el rango cubre el original con acento", () => {
    const r = rangoCoincidencia("Martínez", normalizarTexto("martinez"));
    expect(r).toEqual({ inicio: 0, fin: 8 });
    expect("Martínez".slice(r!.inicio, r!.fin)).toBe("Martínez");
  });

  it("una búsqueda sin acento resalta la porción CON acento del original", () => {
    // "tine" (sin acento) aparece dentro de "Martínez" como "tíne" (con acento).
    const r = rangoCoincidencia("Martínez", normalizarTexto("tine"));
    expect(r).toEqual({ inicio: 3, fin: 7 });
    expect("Martínez".slice(r!.inicio, r!.fin)).toBe("tíne");
  });

  it("sin coincidencia devuelve null", () => {
    expect(rangoCoincidencia("Martínez", normalizarTexto("xyz"))).toBeNull();
  });

  it("coincide en medio de una frase con varias palabras", () => {
    const r = rangoCoincidencia("Serie Martínez Deluxe", normalizarTexto("martinez"));
    expect(r).toEqual({ inicio: 6, fin: 14 });
    expect("Serie Martínez Deluxe".slice(r!.inicio, r!.fin)).toBe("Martínez");
  });
});

/* ============ buscarSugerencias ============ */

describe("buscarSugerencias: activación", () => {
  it("con menos de 2 caracteres no busca nada", () => {
    const r = buscarSugerencias("t", INDICE, MARCAS, CATEGORIAS);
    expect(r.hayResultados).toBe(false);
    expect(r.productos).toEqual([]);
    expect(r.entidades).toEqual([]);
  });

  it("con 2 caracteres ya busca", () => {
    const r = buscarSugerencias("ta", INDICE, MARCAS, CATEGORIAS);
    expect(r.productos.length).toBeGreaterThan(0);
  });

  it("sin resultados devuelve todo vacío", () => {
    const r = buscarSugerencias("zzzzz", INDICE, MARCAS, CATEGORIAS);
    expect(r).toEqual({ entidades: [], productos: [], hayResultados: false });
  });
});

describe("buscarSugerencias: dónde matchea cada producto", () => {
  it("coincide por nombre y devuelve el rango sobre el nombre", () => {
    const r = buscarSugerencias("gln12e", INDICE, MARCAS, CATEGORIAS);
    const fila = r.productos.find((p) => p.producto.slug === "gln12e");
    expect(fila?.rangoNombre).not.toBeNull();
    expect(fila?.rangoMarca).toBeNull();
  });

  it("coincide por marca cuando el nombre no la contiene", () => {
    const r = buscarSugerencias("nux", INDICE, MARCAS, CATEGORIAS);
    const fila = r.productos.find((p) => p.producto.slug === "mg30");
    expect(fila?.rangoNombre).toBeNull();
    expect(fila?.rangoMarca).toEqual({ inicio: 0, fin: 3 });
  });

  it("coincide por tag cuando ni el nombre ni la marca la contienen", () => {
    const r = buscarSugerencias("exclu", INDICE, MARCAS, CATEGORIAS);
    const fila = r.productos.find((p) => p.producto.slug === "sorpresa");
    expect(fila).toBeDefined();
    expect(fila?.rangoNombre).toBeNull();
    expect(fila?.rangoMarca).toBeNull();
  });

  it("una búsqueda sin acento encuentra un producto con acento en el nombre", () => {
    const r = buscarSugerencias("martinez", INDICE, MARCAS, CATEGORIAS);
    expect(r.productos.some((p) => p.producto.slug === "martinez")).toBe(true);
  });

  it("una búsqueda con acento encuentra un producto sin acento en el nombre", () => {
    const r = buscarSugerencias("camarón", INDICE, MARCAS, CATEGORIAS);
    expect(r.productos.some((p) => p.producto.slug === "camaron")).toBe(true);
  });
});

describe("buscarSugerencias: tope de productos", () => {
  it("no devuelve más de MAX_SUGERENCIAS_PRODUCTO aunque haya más matches", () => {
    const muchos = Array.from({ length: MAX_SUGERENCIAS_PRODUCTO + 5 }, (_, i) =>
      producto({ slug: `p${i}`, nombre: `Modelo Compartido ${i}`, marca: "Compartida" }),
    );
    const r = buscarSugerencias("compartid", construirIndice(muchos), MARCAS, CATEGORIAS);
    expect(r.productos).toHaveLength(MAX_SUGERENCIAS_PRODUCTO);
  });
});

describe("buscarSugerencias: marcas y categorías en el grupo aparte", () => {
  it("una marca que matchea aparece como entidad tipo marca", () => {
    const r = buscarSugerencias("taka", INDICE, MARCAS, CATEGORIAS);
    const marca = r.entidades.find((e) => e.tipo === "marca");
    expect(marca).toMatchObject({ tipo: "marca", etiqueta: "Marca", nombre: "Takamine" });
  });

  it("una categoría que matchea aparece como entidad tipo categoria", () => {
    const r = buscarSugerencias("efec", INDICE, MARCAS, CATEGORIAS);
    const categoria = r.entidades.find((e) => e.tipo === "categoria");
    expect(categoria).toMatchObject({
      tipo: "categoria",
      etiqueta: "Categoría",
      nombre: "Efectos y pedaleras",
      id: "efectos",
    });
  });

  it("cuando el texto matchea marca y categoría a la vez, las dos aparecen juntas", () => {
    // "nux" es la marca y también matchea "Efectos y pedaleras"... uso un
    // universo chico donde una sola búsqueda pega en las dos listas.
    const marcasLocales: Marca[] = [
      { nombre: "Efectos Pro", slug: "efectos-pro", cantidad: 1, categorias: ["efectos"] },
    ];
    const r = buscarSugerencias("efect", INDICE, marcasLocales, CATEGORIAS);
    const tipos = r.entidades.map((e) => e.tipo);
    expect(tipos).toContain("marca");
    expect(tipos).toContain("categoria");
  });

  it("no matchea ninguna marca ni categoría con una búsqueda que no las toca", () => {
    const r = buscarSugerencias("gln12e", INDICE, MARCAS, CATEGORIAS);
    expect(r.entidades).toEqual([]);
  });
});
