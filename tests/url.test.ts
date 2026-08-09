import { describe, expect, it } from "vitest";
import { construirHref, objetoAParams } from "@/lib/catalogo/url";

function params(qs: string): URLSearchParams {
  return new URLSearchParams(qs);
}

describe("objetoAParams", () => {
  it("convierte valores simples y múltiples", () => {
    const p = objetoAParams({ cat: "guitarras", marca: ["Fender", "Yamaha"] });
    expect(p.get("cat")).toBe("guitarras");
    expect(p.getAll("marca")).toEqual(["Fender", "Yamaha"]);
  });

  it("omite las claves undefined", () => {
    expect(objetoAParams({ cat: undefined }).toString()).toBe("");
  });
});

describe("construirHref", () => {
  it("agrega un parámetro nuevo", () => {
    expect(construirHref("/catalogo", params(""), { cat: "bajos" })).toBe(
      "/catalogo?cat=bajos",
    );
  });

  it("cambia el valor de un parámetro existente", () => {
    expect(construirHref("/catalogo", params("cat=guitarras"), { cat: "bajos" })).toBe(
      "/catalogo?cat=bajos",
    );
  });

  it("quita un parámetro cuando el valor es null", () => {
    expect(construirHref("/catalogo", params("cat=guitarras"), { cat: null })).toBe(
      "/catalogo",
    );
  });

  it("quita un parámetro cuando el valor es string vacío", () => {
    expect(construirHref("/catalogo", params("q=strato"), { q: "" })).toBe("/catalogo");
  });

  it("conserva los parámetros que no se tocan", () => {
    const href = construirHref("/catalogo", params("cat=guitarras&orden=precio-asc"), {
      q: "strato",
    });
    const resultado = new URLSearchParams(href.split("?")[1]);
    expect(resultado.get("cat")).toBe("guitarras");
    expect(resultado.get("orden")).toBe("precio-asc");
    expect(resultado.get("q")).toBe("strato");
  });

  it("escribe todos los valores de un filtro múltiple", () => {
    const href = construirHref("/catalogo", params(""), {
      marca: ["Fender", "Yamaha"],
    });
    expect(new URLSearchParams(href.split("?")[1]).getAll("marca")).toEqual([
      "Fender",
      "Yamaha",
    ]);
  });

  it("quitar el último valor de un filtro múltiple elimina el parámetro entero", () => {
    // Array vacío = no queda ninguna marca seleccionada: no debe quedar "marca=" colgando
    expect(construirHref("/catalogo", params("marca=Fender"), { marca: [] })).toBe(
      "/catalogo",
    );
  });

  it("quitar una marca de dos deja solo la otra", () => {
    const href = construirHref("/catalogo", params("marca=Fender&marca=Yamaha"), {
      marca: ["Yamaha"],
    });
    expect(new URLSearchParams(href.split("?")[1]).getAll("marca")).toEqual(["Yamaha"]);
  });

  it("cambiar un filtro resetea la página a 1 (quita el parámetro)", () => {
    expect(construirHref("/catalogo", params("cat=guitarras&pagina=3"), { cat: "bajos" })).toBe(
      "/catalogo?cat=bajos",
    );
  });

  it("cambiar de página NO resetea la página", () => {
    const href = construirHref("/catalogo", params("cat=guitarras&pagina=2"), {
      pagina: "3",
    });
    const resultado = new URLSearchParams(href.split("?")[1]);
    expect(resultado.get("pagina")).toBe("3");
    expect(resultado.get("cat")).toBe("guitarras");
  });

  it("volver a la página 1 quita el parámetro en vez de escribir pagina=1", () => {
    expect(construirHref("/catalogo", params("pagina=4"), { pagina: null })).toBe(
      "/catalogo",
    );
  });

  it("sin parámetros devuelve el pathname pelado, sin '?'", () => {
    expect(construirHref("/catalogo", params(""), {})).toBe("/catalogo");
  });

  it("no muta el URLSearchParams recibido", () => {
    const original = params("cat=guitarras");
    construirHref("/catalogo", original, { cat: "bajos", q: "algo" });
    expect(original.toString()).toBe("cat=guitarras");
  });
});
