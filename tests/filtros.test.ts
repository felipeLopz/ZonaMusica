import { describe, expect, it } from "vitest";
import {
  filtrarProductos,
  hayPrecios,
  normalizarTexto,
  ordenarProductos,
  ordenesDisponibles,
  paginar,
  parseFiltros,
  type FiltrosCatalogo,
} from "@/lib/catalogo/filtros";
import type { Producto } from "@/lib/types";

/** Filtros vacíos, para partir de un estado neutro en cada caso. */
const VACIOS: FiltrosCatalogo = {
  cat: null,
  marca: [],
  min: null,
  max: null,
  estado: [],
  orden: "relevancia",
  q: "",
  pagina: 1,
};

function producto(over: Partial<Producto> = {}): Producto {
  return {
    id: "x1",
    slug: "x1",
    nombre: "Producto",
    marca: "Marca",
    categoria: "guitarras",
    precio: 100000,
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

describe("parseFiltros (catálogo con precios)", () => {
  // Segundo argumento en true: simula un catálogo que publica precios,
  // donde min/max y los órdenes por precio son válidos.
  it("lee una combinación completa de parámetros válidos", () => {
    expect(
      parseFiltros(
        {
          cat: "guitarras",
          marca: ["Fender", "Yamaha"],
          min: "200000",
          max: "900000",
          estado: "disponible",
          orden: "precio-asc",
          q: "strato",
          pagina: "2",
        },
        true,
      ),
    ).toEqual({
      cat: "guitarras",
      marca: ["Fender", "Yamaha"],
      min: 200000,
      max: 900000,
      estado: ["disponible"],
      orden: "precio-asc",
      q: "strato",
      pagina: 2,
    });
  });

  it("sin parámetros devuelve el estado neutro", () => {
    expect(parseFiltros({}, true)).toEqual(VACIOS);
  });

  it("descarta una categoría inexistente en vez de romper", () => {
    expect(parseFiltros({ cat: "trombones-de-vara" }, true).cat).toBeNull();
  });

  it("da vuelta min y max cuando vienen invertidos", () => {
    const f = parseFiltros({ min: "900000", max: "1000" }, true);
    expect(f.min).toBe(1000);
    expect(f.max).toBe(900000);
  });

  it("ignora precios negativos y no numéricos", () => {
    expect(parseFiltros({ min: "-500", max: "abc" }, true)).toMatchObject({
      min: null,
      max: null,
    });
  });

  it("normaliza una página negativa a 1", () => {
    expect(parseFiltros({ pagina: "-5" }).pagina).toBe(1);
  });

  it("normaliza una página no numérica a 1", () => {
    expect(parseFiltros({ pagina: "abc" }).pagina).toBe(1);
  });

  it("normaliza una página decimal a 1", () => {
    expect(parseFiltros({ pagina: "2.7" }).pagina).toBe(1);
  });

  it("descarta estados y órdenes inventados", () => {
    const f = parseFiltros({ estado: ["disponible", "explotado"], orden: "por-color" });
    expect(f.estado).toEqual(["disponible"]);
    expect(f.orden).toBe("relevancia");
  });

  it("deduplica marcas repetidas y descarta las vacías", () => {
    expect(parseFiltros({ marca: ["Fender", "Fender", "  ", "Yamaha"] }).marca).toEqual([
      "Fender",
      "Yamaha",
    ]);
  });

  it("recorta la búsqueda a 80 caracteres", () => {
    expect(parseFiltros({ q: "a".repeat(200) }).q).toHaveLength(80);
  });
});

describe("hayPrecios / ordenesDisponibles", () => {
  it("hayPrecios detecta si al menos un producto publica precio", () => {
    expect(hayPrecios([producto({ precio: undefined })])).toBe(false);
    expect(hayPrecios([producto({ precio: undefined }), producto({ precio: 100 })])).toBe(
      true,
    );
    expect(hayPrecios([])).toBe(false);
  });

  it("sin precios, el select de orden no ofrece precio-asc ni precio-desc", () => {
    expect(ordenesDisponibles(false)).toEqual(["relevancia", "nombre-asc", "nuevos"]);
  });

  it("con precios, ofrece los cinco órdenes", () => {
    expect(ordenesDisponibles(true)).toEqual([
      "relevancia",
      "precio-asc",
      "precio-desc",
      "nombre-asc",
      "nuevos",
    ]);
  });
});

describe("parseFiltros (catálogo sin precios)", () => {
  // Con conPrecios en false — el caso real de hoy: el comercio no publica
  // precios — la normalización descarta lo que la UI no pudo generar.
  it("descarta min y max aunque lleguen por URL", () => {
    expect(parseFiltros({ min: "1000", max: "5000" }, false)).toMatchObject({
      min: null,
      max: null,
    });
  });

  it("normaliza los órdenes por precio a relevancia", () => {
    expect(parseFiltros({ orden: "precio-asc" }, false).orden).toBe("relevancia");
    expect(parseFiltros({ orden: "precio-desc" }, false).orden).toBe("relevancia");
  });

  it("conserva los órdenes que no dependen del precio", () => {
    expect(parseFiltros({ orden: "nombre-asc" }, false).orden).toBe("nombre-asc");
  });
});

describe("normalizarTexto", () => {
  it("quita acentos y baja a minúsculas", () => {
    expect(normalizarTexto("Martínez")).toBe("martinez");
    expect(normalizarTexto("CLÁSICA")).toBe("clasica");
  });
});

describe("búsqueda sin acentos", () => {
  const martinez = producto({ nombre: "Criolla Martínez", marca: "Martínez" });

  it('"martinez" encuentra "Martínez"', () => {
    const r = filtrarProductos([martinez], { ...VACIOS, q: "martinez" });
    expect(r).toHaveLength(1);
  });

  it('"Martínez" encuentra un producto escrito sin acento', () => {
    const sinAcento = producto({ nombre: "Criolla Martinez" });
    const r = filtrarProductos([sinAcento], { ...VACIOS, q: "Martínez" });
    expect(r).toHaveLength(1);
  });

  it("busca también en marca y tags", () => {
    const lista = [
      producto({ id: "a", nombre: "Nada", marca: "Fender", tags: [] }),
      producto({ id: "b", nombre: "Nada", marca: "Otra", tags: ["oferta"] }),
    ];
    expect(filtrarProductos(lista, { ...VACIOS, q: "fender" }).map((p) => p.id)).toEqual(["a"]);
    expect(filtrarProductos(lista, { ...VACIOS, q: "oferta" }).map((p) => p.id)).toEqual(["b"]);
  });
});

describe("filtrarProductos", () => {
  const lista = [
    producto({ id: "a", categoria: "guitarras", marca: "Fender", precio: 500000, estado: "disponible" }),
    producto({ id: "b", categoria: "guitarras", marca: "Yamaha", precio: 200000, estado: "a-pedido" }),
    producto({ id: "c", categoria: "bajos", marca: "Fender", precio: 900000, estado: "disponible" }),
  ];

  it("filtra por categoría", () => {
    expect(filtrarProductos(lista, { ...VACIOS, cat: "bajos" }).map((p) => p.id)).toEqual(["c"]);
  });

  it("filtra por marca (selección múltiple)", () => {
    expect(
      filtrarProductos(lista, { ...VACIOS, marca: ["Fender"] }).map((p) => p.id),
    ).toEqual(["a", "c"]);
  });

  it("filtra por rango de precio inclusive en los bordes", () => {
    expect(
      filtrarProductos(lista, { ...VACIOS, min: 200000, max: 500000 }).map((p) => p.id),
    ).toEqual(["a", "b"]);
  });

  it("filtra por estado", () => {
    expect(
      filtrarProductos(lista, { ...VACIOS, estado: ["a-pedido"] }).map((p) => p.id),
    ).toEqual(["b"]);
  });

  it("combina varios criterios a la vez", () => {
    const r = filtrarProductos(lista, {
      ...VACIOS,
      cat: "guitarras",
      marca: ["Fender"],
      min: 100000,
      max: 600000,
      estado: ["disponible"],
    });
    expect(r.map((p) => p.id)).toEqual(["a"]);
  });

  it("devuelve vacío cuando la combinación no matchea nada", () => {
    const r = filtrarProductos(lista, { ...VACIOS, cat: "bajos", marca: ["Yamaha"] });
    expect(r).toEqual([]);
  });

  it("un producto sin precio nunca se filtra por rango: queda siempre visible", () => {
    const mixta = [
      producto({ id: "con-precio", precio: 500000 }),
      producto({ id: "sin-precio", precio: undefined }),
    ];
    const r = filtrarProductos(mixta, { ...VACIOS, min: 600000, max: 900000 });
    expect(r.map((p) => p.id)).toEqual(["sin-precio"]);
  });

  it("el resto de los filtros sí aplica a productos sin precio", () => {
    const soloSinPrecio = [producto({ id: "x", precio: undefined, marca: "Takamine" })];
    expect(
      filtrarProductos(soloSinPrecio, { ...VACIOS, marca: ["Yamaha"] }),
    ).toEqual([]);
  });
});

describe("ordenarProductos", () => {
  const lista = [
    producto({ id: "medio", nombre: "Bravo", precio: 500 }),
    producto({ id: "caro", nombre: "Alfa", precio: 900, tags: ["nuevo-ingreso"] }),
    producto({ id: "barato", nombre: "Charlie", precio: 100 }),
  ];

  it("relevancia conserva el orden de catálogo", () => {
    expect(ordenarProductos(lista, "relevancia").map((p) => p.id)).toEqual([
      "medio",
      "caro",
      "barato",
    ]);
  });

  it("precio-asc ordena de menor a mayor", () => {
    expect(ordenarProductos(lista, "precio-asc").map((p) => p.id)).toEqual([
      "barato",
      "medio",
      "caro",
    ]);
  });

  it("precio-desc ordena de mayor a menor", () => {
    expect(ordenarProductos(lista, "precio-desc").map((p) => p.id)).toEqual([
      "caro",
      "medio",
      "barato",
    ]);
  });

  it("nombre-asc ordena alfabéticamente en español", () => {
    expect(ordenarProductos(lista, "nombre-asc").map((p) => p.nombre)).toEqual([
      "Alfa",
      "Bravo",
      "Charlie",
    ]);
  });

  it("nuevos pone primero los tageados como nuevo-ingreso", () => {
    expect(ordenarProductos(lista, "nuevos")[0].id).toBe("caro");
  });

  it("los productos sin precio van al final en ambos órdenes por precio", () => {
    const mixta = [
      producto({ id: "sin-precio", precio: undefined }),
      producto({ id: "caro", precio: 900 }),
      producto({ id: "barato", precio: 100 }),
    ];
    expect(ordenarProductos(mixta, "precio-asc").map((p) => p.id)).toEqual([
      "barato",
      "caro",
      "sin-precio",
    ]);
    expect(ordenarProductos(mixta, "precio-desc").map((p) => p.id)).toEqual([
      "caro",
      "barato",
      "sin-precio",
    ]);
  });

  it("no muta el array recibido", () => {
    const original = [...lista];
    ordenarProductos(lista, "precio-asc");
    expect(lista).toEqual(original);
  });
});

describe("paginar", () => {
  const items = Array.from({ length: 55 }, (_, i) => i + 1);

  it("página 1 devuelve los primeros elementos", () => {
    const r = paginar(items, 1, 24);
    expect(r.items[0]).toBe(1);
    expect(r.items).toHaveLength(24);
    expect(r).toMatchObject({ pagina: 1, totalPaginas: 3, total: 55 });
  });

  it("la última página devuelve el resto", () => {
    const r = paginar(items, 3, 24);
    expect(r.items).toEqual([49, 50, 51, 52, 53, 54, 55]);
    expect(r.pagina).toBe(3);
  });

  it("una página fuera de rango cae en la última", () => {
    const r = paginar(items, 99, 24);
    expect(r.pagina).toBe(3);
    expect(r.items[0]).toBe(49);
  });

  it("una lista vacía deja totalPaginas en 1 y no rompe", () => {
    expect(paginar([], 1, 24)).toEqual({
      items: [],
      pagina: 1,
      totalPaginas: 1,
      total: 0,
    });
  });
});
