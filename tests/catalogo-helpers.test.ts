import { describe, expect, it } from "vitest";
import {
  chipsDeFiltros,
  contarFiltrosActivos,
  filtrosAParams,
  hayFiltrosActivos,
  marcasDisponibles,
  parseFiltros,
  type FiltrosCatalogo,
} from "@/lib/catalogo/filtros";
import { PRODUCTOS } from "@/lib/data/productos";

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

describe("marcasDisponibles", () => {
  it("devuelve las marcas ordenadas alfabéticamente", () => {
    const marcas = marcasDisponibles(PRODUCTOS, null).map((m) => m.marca);
    expect([...marcas].sort((a, b) => a.localeCompare(b, "es"))).toEqual(marcas);
  });

  it("cuenta bien los productos de cada marca", () => {
    const yamaha = marcasDisponibles(PRODUCTOS, null).find((m) => m.marca === "Yamaha");
    // Yamaha aparece en guitarras, teclados y audio
    expect(yamaha?.cantidad).toBe(3);
  });

  it("acota las marcas a la categoría activa", () => {
    const marcas = marcasDisponibles(PRODUCTOS, "guitarras").map((m) => m.marca);
    expect(marcas).toContain("Takamine");
    expect(marcas).not.toContain("Anleon");
  });

  it("la suma de las cantidades da el total de productos", () => {
    const total = marcasDisponibles(PRODUCTOS, null).reduce((n, m) => n + m.cantidad, 0);
    expect(total).toBe(PRODUCTOS.length);
  });
});

describe("hayFiltrosActivos / contarFiltrosActivos", () => {
  it("sin filtros no cuenta ninguno", () => {
    expect(hayFiltrosActivos(VACIOS)).toBe(false);
    expect(contarFiltrosActivos(VACIOS)).toBe(0);
  });

  it("el orden solo no cuenta como filtro activo", () => {
    const f = { ...VACIOS, orden: "precio-asc" as const };
    expect(hayFiltrosActivos(f)).toBe(false);
    expect(contarFiltrosActivos(f)).toBe(0);
  });

  it("el rango de precio cuenta como uno solo aunque tenga min y max", () => {
    expect(contarFiltrosActivos({ ...VACIOS, min: 1000, max: 5000 })).toBe(1);
  });

  it("cuenta cada marca y cada estado por separado", () => {
    expect(
      contarFiltrosActivos({
        ...VACIOS,
        cat: "guitarras",
        marca: ["Fender", "Yamaha"],
        estado: ["disponible"],
        q: "strato",
      }),
    ).toBe(5);
  });
});

describe("filtrosAParams", () => {
  it("omite los valores por defecto (orden relevancia y página 1)", () => {
    expect(filtrosAParams(VACIOS).toString()).toBe("");
  });

  it("serializa todo el estado no vacío", () => {
    const p = filtrosAParams({
      ...VACIOS,
      cat: "guitarras",
      marca: ["Fender", "Yamaha"],
      min: 1000,
      max: 5000,
      estado: ["disponible"],
      orden: "precio-asc",
      q: "strato",
      pagina: 3,
    });
    expect(p.get("cat")).toBe("guitarras");
    expect(p.getAll("marca")).toEqual(["Fender", "Yamaha"]);
    expect(p.get("min")).toBe("1000");
    expect(p.get("max")).toBe("5000");
    expect(p.getAll("estado")).toEqual(["disponible"]);
    expect(p.get("orden")).toBe("precio-asc");
    expect(p.get("q")).toBe("strato");
    expect(p.get("pagina")).toBe("3");
  });

  it("hace ida y vuelta con parseFiltros sin perder información", () => {
    const original: FiltrosCatalogo = {
      cat: "bajos",
      marca: ["Squier"],
      min: 500,
      max: 900,
      estado: ["a-pedido", "sin-stock"],
      orden: "nombre-asc",
      q: "bajo",
      pagina: 2,
    };
    const roundtrip = parseFiltros(
      Object.fromEntries(
        Array.from(filtrosAParams(original).keys()).map((k) => {
          const todos = filtrosAParams(original).getAll(k);
          return [k, todos.length > 1 ? todos : todos[0]];
        }),
      ),
      // conPrecios en true: el roundtrip incluye min/max
      true,
    );
    expect(roundtrip).toEqual(original);
  });

  it("limpia la basura de una URL pegada a mano", () => {
    // cat inventada, página no numérica: no deben sobrevivir a la ida y vuelta
    const limpio = filtrosAParams(parseFiltros({ cat: "xxx", pagina: "abc", q: "ok" }));
    expect(limpio.toString()).toBe("q=ok");
  });
});

describe("chipsDeFiltros", () => {
  it("sin filtros no genera chips", () => {
    expect(chipsDeFiltros(VACIOS)).toEqual([]);
  });

  it("genera un chip por marca, cada uno quitando solo la suya", () => {
    const chips = chipsDeFiltros({ ...VACIOS, marca: ["Fender", "Yamaha"] });
    expect(chips).toHaveLength(2);
    expect(chips[0].quitar).toEqual({ marca: ["Yamaha"] });
    expect(chips[1].quitar).toEqual({ marca: ["Fender"] });
  });

  it("el rango de precio genera un solo chip que borra min y max juntos", () => {
    const chips = chipsDeFiltros({ ...VACIOS, min: 300000, max: 700000 });
    expect(chips).toHaveLength(1);
    expect(chips[0].quitar).toEqual({ min: null, max: null });
  });

  it("etiqueta los rangos abiertos como Desde / Hasta", () => {
    expect(chipsDeFiltros({ ...VACIOS, min: 300000 })[0].label).toMatch(/^Desde/);
    expect(chipsDeFiltros({ ...VACIOS, max: 300000 })[0].label).toMatch(/^Hasta/);
  });

  it("usa el nombre visible de la categoría, no el id", () => {
    expect(chipsDeFiltros({ ...VACIOS, cat: "efectos" })[0].label).toBe(
      "Efectos y pedaleras",
    );
  });

  it("las keys de los chips son únicas", () => {
    const chips = chipsDeFiltros({
      ...VACIOS,
      cat: "guitarras",
      marca: ["Fender", "Yamaha"],
      min: 1000,
      estado: ["disponible", "a-pedido"],
      q: "algo",
    });
    const keys = chips.map((c) => c.key);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
