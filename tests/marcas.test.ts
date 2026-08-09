import { describe, expect, it } from "vitest";
import type { Categoria, Producto } from "@/lib/types";
import { derivarMarcas } from "@/lib/data/marcas";

function producto(over: Partial<Producto> & { slug: string }): Producto {
  return {
    id: over.slug,
    nombre: over.slug,
    marca: "Marca",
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
  { id: "bajos", nombre: "Bajos", slug: "bajos", descripcionCorta: "", cantidadModelos: 0 },
];

const PRODUCTOS: Producto[] = [
  producto({ slug: "g1", marca: "Takamine", categoria: "guitarras" }),
  producto({ slug: "g2", marca: "Takamine", categoria: "guitarras" }),
  producto({ slug: "g3", marca: "Takamine", categoria: "efectos" }),
  producto({ slug: "e1", marca: "NUX", categoria: "efectos" }),
  producto({ slug: "b1", marca: "Electro-Harmonix", categoria: "bajos" }),
];

describe("derivarMarcas", () => {
  it("cuenta los productos de cada marca", () => {
    const marcas = derivarMarcas(PRODUCTOS, CATEGORIAS);
    expect(marcas.find((m) => m.nombre === "Takamine")?.cantidad).toBe(3);
    expect(marcas.find((m) => m.nombre === "NUX")?.cantidad).toBe(1);
  });

  it("junta las categorías donde la marca tiene productos, sin repetir, en el orden de CATEGORIAS", () => {
    const marcas = derivarMarcas(PRODUCTOS, CATEGORIAS);
    const takamine = marcas.find((m) => m.nombre === "Takamine");
    // Aparece en guitarras dos veces y en efectos una: la categoría no se duplica.
    expect(takamine?.categorias).toEqual(["guitarras", "efectos"]);
  });

  it("una marca en una sola categoría trae un array de un elemento", () => {
    const marcas = derivarMarcas(PRODUCTOS, CATEGORIAS);
    expect(marcas.find((m) => m.nombre === "NUX")?.categorias).toEqual(["efectos"]);
  });

  it("arma el slug sin acentos, en minúsculas y con guiones", () => {
    const marcas = derivarMarcas(
      [producto({ slug: "x", marca: "Electro-Harmonix" })],
      CATEGORIAS,
    );
    expect(marcas[0].slug).toBe("electro-harmonix");
  });

  it("ordena las marcas alfabéticamente", () => {
    const marcas = derivarMarcas(PRODUCTOS, CATEGORIAS);
    expect(marcas.map((m) => m.nombre)).toEqual([
      "Electro-Harmonix",
      "NUX",
      "Takamine",
    ]);
  });

  it("sin productos no hay marcas", () => {
    expect(derivarMarcas([], CATEGORIAS)).toEqual([]);
  });
});
