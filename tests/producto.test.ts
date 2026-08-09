import { describe, expect, it } from "vitest";
import {
  descuentoPorcentaje,
  ESTADO_CORTO,
  ESTADO_FICHA,
  ESTADO_SCHEMA,
  getProductoPorSlug,
  productosRelacionados,
} from "@/lib/producto";
import { PRODUCTOS } from "@/lib/data/productos";
import type { Producto } from "@/lib/types";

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

describe("getProductoPorSlug", () => {
  it("encuentra un producto real del catálogo", () => {
    expect(getProductoPorSlug("gracia-campero")?.marca).toBe("Gracia");
  });

  it("devuelve undefined para un slug inexistente", () => {
    expect(getProductoPorSlug("no-existe")).toBeUndefined();
  });

  it("todos los slugs del catálogo son únicos", () => {
    const slugs = PRODUCTOS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("descuentoPorcentaje", () => {
  it("calcula el porcentaje redondeado", () => {
    expect(descuentoPorcentaje(producto({ precio: 520000, precioAnterior: 610000 }))).toBe(15);
  });

  it("devuelve null si no hay precio anterior", () => {
    expect(descuentoPorcentaje(producto())).toBeNull();
  });

  it("devuelve null si el precio anterior no es mayor (no inventa descuentos)", () => {
    expect(descuentoPorcentaje(producto({ precio: 100, precioAnterior: 100 }))).toBeNull();
    expect(descuentoPorcentaje(producto({ precio: 100, precioAnterior: 80 }))).toBeNull();
  });

  it("devuelve null si el producto no publica precio", () => {
    expect(
      descuentoPorcentaje(producto({ precio: undefined, precioAnterior: 200 })),
    ).toBeNull();
  });
});

describe("productosRelacionados", () => {
  it("nunca incluye el producto actual", () => {
    for (const p of PRODUCTOS) {
      const r = productosRelacionados(p);
      expect(r.some((x) => x.id === p.id)).toBe(false);
    }
  });

  it("prioriza los de la misma categoría cuando alcanzan", () => {
    const universo = [
      producto({ id: "actual", categoria: "guitarras" }),
      producto({ id: "g1", categoria: "guitarras" }),
      producto({ id: "g2", categoria: "guitarras" }),
      producto({ id: "b1", categoria: "bajos" }),
    ];
    const r = productosRelacionados(universo[0], 2, universo);
    expect(r.map((p) => p.id)).toEqual(["g1", "g2"]);
  });

  it("completa con productos de otras categorías que comparten tags", () => {
    const universo = [
      producto({ id: "actual", categoria: "efectos", tags: ["nuevo-ingreso"] }),
      producto({ id: "otro-tag", categoria: "teclados", tags: ["nuevo-ingreso"] }),
      producto({ id: "sin-relacion", categoria: "bajos", tags: [] }),
    ];
    const r = productosRelacionados(universo[0], 2, universo);
    expect(r[0].id).toBe("otro-tag");
  });

  it("devuelve como mucho la cantidad pedida", () => {
    for (const p of PRODUCTOS) {
      expect(productosRelacionados(p, 4).length).toBeLessThanOrEqual(4);
    }
  });

  it("con el catálogo real siempre llena las 4 tarjetas", () => {
    // Si alguna quedara corta, la grilla del pie de ficha se vería coja.
    for (const p of PRODUCTOS) {
      expect(productosRelacionados(p, 4)).toHaveLength(4);
    }
  });

  it("no rompe cuando el universo es solo el producto actual", () => {
    const solo = producto({ id: "unico" });
    expect(productosRelacionados(solo, 4, [solo])).toEqual([]);
  });
});

describe("mapas de estado", () => {
  const estados = ["disponible", "a-pedido", "sin-stock"] as const;

  it("los tres mapas cubren los tres estados", () => {
    for (const e of estados) {
      expect(ESTADO_CORTO[e]).toBeTruthy();
      expect(ESTADO_FICHA[e]).toBeTruthy();
      expect(ESTADO_SCHEMA[e]).toBeTruthy();
    }
  });

  it("availability mapea a las URLs de schema.org correctas", () => {
    expect(ESTADO_SCHEMA.disponible).toBe("https://schema.org/InStock");
    expect(ESTADO_SCHEMA["a-pedido"]).toBe("https://schema.org/PreOrder");
    expect(ESTADO_SCHEMA["sin-stock"]).toBe("https://schema.org/OutOfStock");
  });
});
