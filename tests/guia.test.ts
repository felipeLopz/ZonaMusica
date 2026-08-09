import { describe, expect, it } from "vitest";
import type { Producto } from "@/lib/types";
import {
  motivoRecomendacion,
  puntuarProducto,
  PUNTAJE_SOLO_CATEGORIA,
  recomendar,
} from "@/lib/guia/motor";
import {
  opcionesUso,
  parseRespuestasGuia,
  pasoActual,
  pasosVisibles,
  RESPUESTAS_VACIAS,
} from "@/lib/guia/preguntas";
import { TAGS_POR_NIVEL, TAGS_POR_USO } from "@/lib/guia/tags";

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

/* ============ MOTOR DE PUNTAJE ============ */

describe("puntuarProducto", () => {
  it("la categoría es excluyente: si no coincide, devuelve null (no un puntaje bajo)", () => {
    const bajo = producto({ slug: "b1", categoria: "bajos" });
    expect(puntuarProducto(bajo, "guitarras", ["acustica"], ["casa"])).toBeNull();
  });

  it("una categoría que coincide sin ningún tag da el piso de 10 más estado/destacado", () => {
    const p = producto({ slug: "g1", categoria: "guitarras", tags: [] });
    const r = puntuarProducto(p, "guitarras", ["acustica"], ["casa"]);
    // 10 (categoría) + 0 tags + 0 destacado + 2 (disponible)
    expect(r?.puntaje).toBe(12);
    expect(r?.tagsQueSumaron).toEqual([]);
  });

  it("cada tag que matchea nivel o uso suma 3", () => {
    const p = producto({
      slug: "g2",
      categoria: "guitarras",
      tags: ["acustica", "criolla", "otro-tag"],
    });
    // "acustica" matchea nivel y uso (dos tablas, +3 cada una); "criolla"
    // matchea solo uso; "otro-tag" no matchea nada.
    const r = puntuarProducto(p, "guitarras", ["acustica"], ["acustica", "criolla"]);
    // 10 + 3 (nivel: acustica) + 6 (uso: acustica + criolla) + 0 + 2 = 21
    expect(r?.puntaje).toBe(21);
    expect(r?.tagsQueSumaron.sort()).toEqual(["acustica", "criolla"]);
  });

  it("destacado suma 1", () => {
    const p = producto({ slug: "g3", categoria: "guitarras", destacado: true });
    const r = puntuarProducto(p, "guitarras", [], []);
    expect(r?.puntaje).toBe(13); // 10 + 1 + 2 (disponible)
  });

  it("sin-stock resta 5, a-pedido no suma ni resta, disponible suma 2", () => {
    const disponible = producto({ slug: "d1", estado: "disponible" });
    const aPedido = producto({ slug: "d2", estado: "a-pedido" });
    const sinStock = producto({ slug: "d3", estado: "sin-stock" });

    expect(puntuarProducto(disponible, "guitarras", [], [])?.puntaje).toBe(12);
    expect(puntuarProducto(aPedido, "guitarras", [], [])?.puntaje).toBe(10);
    expect(puntuarProducto(sinStock, "guitarras", [], [])?.puntaje).toBe(5);
  });

  it("un tag que matchea las dos tablas no se repite en tagsQueSumaron", () => {
    const p = producto({ slug: "g4", categoria: "guitarras", tags: ["acustica"] });
    const r = puntuarProducto(p, "guitarras", ["acustica"], ["acustica"]);
    expect(r?.puntaje).toBe(18); // 10 + 3 (nivel) + 3 (uso) + 0 (destacado) + 2 (disponible)
    expect(r?.tagsQueSumaron).toEqual(["acustica"]);
  });
});

describe("recomendar: orden y tope de 3", () => {
  const productos: Producto[] = [
    producto({ slug: "sin-match", categoria: "guitarras", tags: [] }),
    producto({
      slug: "match-fuerte",
      categoria: "guitarras",
      tags: ["criolla", "clasica"],
      destacado: true,
    }),
    producto({ slug: "match-suave", categoria: "guitarras", tags: ["acustica"] }),
    producto({ slug: "otra-categoria", categoria: "bajos", tags: ["criolla"] }),
    producto({ slug: "cuarto-en-guitarras", categoria: "guitarras", tags: ["acustica"] }),
  ];

  it("devuelve como máximo 3, ordenados de mayor a menor puntaje", () => {
    const r = recomendar("guitarras", "principiante", "casa", productos);
    expect(r.recomendados).toHaveLength(3);
    expect(r.recomendados.map((x) => x.puntaje)).toEqual([
      r.recomendados[0].puntaje,
      r.recomendados[1].puntaje,
      r.recomendados[2].puntaje,
    ]);
    for (let i = 1; i < r.recomendados.length; i++) {
      expect(r.recomendados[i - 1].puntaje).toBeGreaterThanOrEqual(r.recomendados[i].puntaje);
    }
    expect(r.recomendados[0].producto.slug).toBe("match-fuerte");
  });

  it("nunca incluye productos de otra categoría", () => {
    const r = recomendar("guitarras", "principiante", "casa", productos);
    expect(r.recomendados.some((x) => x.producto.slug === "otra-categoria")).toBe(false);
  });

  it("totalEnCategoria cuenta todo lo de la categoría, no solo el top 3", () => {
    const r = recomendar("guitarras", "principiante", "casa", productos);
    expect(r.totalEnCategoria).toBe(4); // las 4 de guitarras, sin contar la de bajos
  });
});

describe("recomendar: menos de 3 productos en la categoría", () => {
  it("devuelve los que haya, sin completar con otra categoría", () => {
    const productos: Producto[] = [
      producto({ slug: "unica", categoria: "teclados", tags: ["arranger"] }),
      producto({ slug: "otra", categoria: "guitarras", tags: ["arranger"] }),
    ];
    const r = recomendar("teclados", "hace-rato", "casa", productos);
    expect(r.recomendados).toHaveLength(1);
    expect(r.totalEnCategoria).toBe(1);
    expect(r.recomendados[0].producto.slug).toBe("unica");
  });

  it("una categoría sin ningún producto no rompe: devuelve vacío", () => {
    const productos: Producto[] = [producto({ slug: "x", categoria: "guitarras" })];
    const r = recomendar("teclados", "principiante", "casa", productos);
    expect(r.recomendados).toEqual([]);
    expect(r.totalEnCategoria).toBe(0);
    expect(r.esRecomendacionSolida).toBe(false);
  });
});

describe("recomendar: puntaje bajo no fuerza una recomendación", () => {
  it("si el mejor producto no supera el piso de solo-categoría, esRecomendacionSolida es false", () => {
    // Ningún tag de este producto matchea ninguna tabla, y está a pedido
    // (0 puntos de estado): puntaje = 10 + 0 + 0 = 10, exactamente el piso.
    const productos: Producto[] = [
      producto({ slug: "neutro", categoria: "guitarras", tags: ["tag-sin-mapeo"], estado: "a-pedido" }),
    ];
    const r = recomendar("guitarras", "principiante", "casa", productos);
    expect(r.recomendados[0].puntaje).toBe(PUNTAJE_SOLO_CATEGORIA);
    expect(r.esRecomendacionSolida).toBe(false);
  });

  it("un solo punto por encima del piso ya cuenta como sólida", () => {
    const productos: Producto[] = [
      producto({ slug: "casi", categoria: "guitarras", tags: [], destacado: true, estado: "a-pedido" }),
    ];
    const r = recomendar("guitarras", "principiante", "casa", productos);
    expect(r.recomendados[0].puntaje).toBe(PUNTAJE_SOLO_CATEGORIA + 1);
    expect(r.esRecomendacionSolida).toBe(true);
  });

  it("aunque no sea sólida, sigue devolviendo los productos de la categoría", () => {
    const productos: Producto[] = [
      producto({ slug: "neutro", categoria: "teclados", tags: [], estado: "a-pedido" }),
    ];
    const r = recomendar("teclados", "principiante", "casa", productos);
    expect(r.recomendados).toHaveLength(1);
    expect(r.esRecomendacionSolida).toBe(false);
  });
});

describe("motivoRecomendacion", () => {
  it("con tags que sumaron, arma una frase específica (no genérica)", () => {
    const p = producto({ slug: "g1", tags: ["criolla", "clasica"] });
    const r = puntuarProducto(p, "guitarras", TAGS_POR_NIVEL.principiante, [])!;
    const motivo = motivoRecomendacion(r);
    expect(motivo).toContain("criolla");
    expect(motivo.endsWith(".")).toBe(true);
  });

  it("sin ningún tag, cae a un motivo derivado del estado o destacado, no a un texto vacío", () => {
    const p = producto({ slug: "g2", tags: [], estado: "disponible" });
    const r = puntuarProducto(p, "guitarras", [], [])!;
    expect(motivoRecomendacion(r).length).toBeGreaterThan(0);
  });
});

/* ============ FLUJO DE PASOS Y PARSEO DE URL ============ */

describe("opcionesUso: cambian según el paso 1", () => {
  it("'cantar' no ofrece 'Aprender en casa'", () => {
    const ids = opcionesUso("cantar").map((o) => o.id);
    expect(ids).not.toContain("casa");
  });

  it("el resto de los instrumentos sí ofrece las 4 opciones", () => {
    for (const que of ["guitarra", "bajo", "bateria", "teclado"] as const) {
      expect(opcionesUso(que).map((o) => o.id)).toEqual(["casa", "ensayar", "vivo", "grabar"]);
    }
  });
});

describe("pasosVisibles y pasoActual", () => {
  it("con precios, el flujo normal tiene 4 pasos", () => {
    expect(pasosVisibles("guitarra", true)).toEqual(["que", "nivel", "uso", "presupuesto"]);
  });

  it("sin precios, el flujo normal tiene 3 pasos", () => {
    expect(pasosVisibles("guitarra", false)).toEqual(["que", "nivel", "uso"]);
  });

  it("'no sé todavía' salta nivel y uso", () => {
    expect(pasosVisibles("no-se", false)).toEqual(["que"]);
    expect(pasosVisibles("no-se", true)).toEqual(["que", "presupuesto"]);
  });

  it("pasoActual empieza en 'que' sin respuestas", () => {
    expect(pasoActual(RESPUESTAS_VACIAS, false)).toBe("que");
  });

  it("pasoActual avanza a medida que se responde", () => {
    expect(pasoActual({ que: "guitarra", nivel: null, uso: null, presupuesto: null }, false)).toBe(
      "nivel",
    );
    expect(
      pasoActual({ que: "guitarra", nivel: "principiante", uso: null, presupuesto: null }, false),
    ).toBe("uso");
    expect(
      pasoActual(
        { que: "guitarra", nivel: "principiante", uso: "casa", presupuesto: null },
        false,
      ),
    ).toBeNull();
  });

  it("con precios, falta presupuesto antes de llegar al resultado", () => {
    expect(
      pasoActual({ que: "guitarra", nivel: "principiante", uso: "casa", presupuesto: null }, true),
    ).toBe("presupuesto");
    expect(
      pasoActual(
        { que: "guitarra", nivel: "principiante", uso: "casa", presupuesto: "hasta-300" },
        true,
      ),
    ).toBeNull();
  });

  it("'no sé todavía' llega al resultado sin nivel ni uso", () => {
    expect(pasoActual({ que: "no-se", nivel: null, uso: null, presupuesto: null }, false)).toBeNull();
  });
});

describe("parseRespuestasGuia", () => {
  it("sin parámetros, todo queda en null", () => {
    expect(parseRespuestasGuia({}, false)).toEqual(RESPUESTAS_VACIAS);
  });

  it("un 'que' inválido degrada a null, y con eso nivel/uso también", () => {
    const r = parseRespuestasGuia({ que: "trombon", nivel: "principiante", uso: "casa" }, false);
    expect(r).toEqual(RESPUESTAS_VACIAS);
  });

  it("un 'nivel' inválido degrada solo el nivel, conserva 'que'", () => {
    const r = parseRespuestasGuia({ que: "guitarra", nivel: "experto", uso: "casa" }, false);
    expect(r.que).toBe("guitarra");
    expect(r.nivel).toBeNull();
    // uso sigue siendo válido en sí mismo, pero pasoActual igual pediría
    // nivel primero — acá solo se prueba que el parseo no lo tira por eso.
    expect(r.uso).toBe("casa");
  });

  it("un 'uso' que no aplica a la categoría elegida se descarta", () => {
    const r = parseRespuestasGuia({ que: "cantar", nivel: "algo", uso: "casa" }, false);
    expect(r.que).toBe("cantar");
    expect(r.uso).toBeNull();
  });

  it("parámetros en cualquier orden dan el mismo resultado", () => {
    const enOrden = parseRespuestasGuia(
      { que: "bajo", nivel: "hace-rato", uso: "ensayar" },
      false,
    );
    const desordenado = parseRespuestasGuia(
      { uso: "ensayar", que: "bajo", nivel: "hace-rato" },
      false,
    );
    expect(desordenado).toEqual(enOrden);
  });

  it("'que' faltante pero nivel/uso presentes: todo queda en null", () => {
    const r = parseRespuestasGuia({ nivel: "principiante", uso: "casa" }, false);
    expect(r).toEqual(RESPUESTAS_VACIAS);
  });

  it("'no sé todavía' ignora nivel y uso aunque vengan en la URL", () => {
    const r = parseRespuestasGuia({ que: "no-se", nivel: "principiante", uso: "casa" }, false);
    expect(r.que).toBe("no-se");
    expect(r.nivel).toBeNull();
    expect(r.uso).toBeNull();
  });

  it("presupuesto se ignora si conPrecios es false, aunque venga válido", () => {
    const r = parseRespuestasGuia(
      { que: "guitarra", nivel: "principiante", uso: "casa", presupuesto: "hasta-300" },
      false,
    );
    expect(r.presupuesto).toBeNull();
  });

  it("presupuesto se acepta si conPrecios es true y el valor es válido", () => {
    const r = parseRespuestasGuia(
      { que: "guitarra", nivel: "principiante", uso: "casa", presupuesto: "hasta-300" },
      true,
    );
    expect(r.presupuesto).toBe("hasta-300");
  });

  it("un presupuesto inválido, con precios activos, degrada a null", () => {
    const r = parseRespuestasGuia(
      { que: "guitarra", nivel: "principiante", uso: "casa", presupuesto: "un-monton" },
      true,
    );
    expect(r.presupuesto).toBeNull();
  });

  it("con parámetros repetidos (array), se queda con el primero", () => {
    const r = parseRespuestasGuia({ que: ["guitarra", "bajo"] }, false);
    expect(r.que).toBe("guitarra");
  });
});
