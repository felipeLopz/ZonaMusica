import { describe, expect, it } from "vitest";
import type { Producto } from "@/lib/types";
import {
  contarDiferencias,
  filasComparacion,
  filasDeSpecs,
  hrefComparar,
  MAX_COMPARAR,
  parseComparar,
  parseSoloDiferencias,
  slugsDeParam,
  sonIguales,
  unionDeSpecs,
} from "@/lib/comparar/comparar";
import {
  alternar,
  quitar,
  reemplazarPor,
  sanearSeleccion,
  SELECCION_VACIA,
  type Seleccion,
} from "@/lib/comparar/seleccion";

/* ============ FIXTURES ============
   Productos mínimos y explícitos: los tests de la unión de specs tienen que
   poder afirmar el orden exacto de las claves sin depender del catálogo
   real, que cambia cuando el comercio carga mercadería. */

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

const GUITARRA_A = producto({
  slug: "guitarra-a",
  nombre: "Guitarra A",
  specs: { Cuerpo: "NEX", Tapa: "Abeto", Mástil: "Caoba", Electrónica: "TP-3G" },
});

const GUITARRA_B = producto({
  slug: "guitarra-b",
  nombre: "Guitarra B",
  specs: { Cuerpo: "Dreadnought", Tapa: "Caoba", Mástil: "Caoba", Cejuela: "42,5 mm" },
});

const GUITARRA_C = producto({
  slug: "guitarra-c",
  nombre: "Guitarra C",
  marca: "Gracia",
  specs: { Tapa: "Abeto macizo", Tamaño: "3/4" },
});

const GUITARRA_D = producto({ slug: "guitarra-d", nombre: "Guitarra D" });

const PEDAL = producto({
  slug: "pedal",
  nombre: "Pedal",
  marca: "NUX",
  categoria: "efectos",
  specs: { Modos: "Overdrive y Fuzz" },
});

const UNIVERSO = [GUITARRA_A, GUITARRA_B, GUITARRA_C, GUITARRA_D, PEDAL];

const seleccionDe = (...productos: Producto[]): Seleccion => ({
  slugs: productos.map((p) => p.slug),
  categoria: productos[0]?.categoria ?? null,
});

/* ============ UNIÓN DE SPECS ============ */

describe("unionDeSpecs", () => {
  it("con un solo producto devuelve sus claves tal cual", () => {
    expect(unionDeSpecs([GUITARRA_A])).toEqual([
      "Cuerpo",
      "Tapa",
      "Mástil",
      "Electrónica",
    ]);
  });

  it("preserva el orden del primer producto y agrega al final lo que solo tiene el segundo", () => {
    expect(unionDeSpecs([GUITARRA_A, GUITARRA_B])).toEqual([
      "Cuerpo",
      "Tapa",
      "Mástil",
      "Electrónica",
      "Cejuela",
    ]);
  });

  it("invertir el orden de los productos invierte el orden de la unión", () => {
    expect(unionDeSpecs([GUITARRA_B, GUITARRA_A])).toEqual([
      "Cuerpo",
      "Tapa",
      "Mástil",
      "Cejuela",
      "Electrónica",
    ]);
  });

  it("con tres productos agrega las claves nuevas en el orden en que aparecen", () => {
    expect(unionDeSpecs([GUITARRA_A, GUITARRA_B, GUITARRA_C])).toEqual([
      "Cuerpo",
      "Tapa",
      "Mástil",
      "Electrónica",
      "Cejuela",
      "Tamaño",
    ]);
  });

  it("no repite una clave que comparten todos", () => {
    const claves = unionDeSpecs([GUITARRA_A, GUITARRA_B, GUITARRA_C]);
    expect(claves.filter((c) => c === "Tapa")).toHaveLength(1);
  });

  it("un producto sin specs no aporta claves", () => {
    expect(unionDeSpecs([GUITARRA_D, GUITARRA_C])).toEqual(["Tapa", "Tamaño"]);
  });

  it("sin productos devuelve una unión vacía", () => {
    expect(unionDeSpecs([])).toEqual([]);
  });
});

describe("filasDeSpecs", () => {
  it("pone null donde el producto no declara la clave", () => {
    const filas = filasDeSpecs([GUITARRA_A, GUITARRA_B]);

    expect(filas.find((f) => f.clave === "Electrónica")?.valores).toEqual([
      "TP-3G",
      null,
    ]);
    expect(filas.find((f) => f.clave === "Cejuela")?.valores).toEqual([
      null,
      "42,5 mm",
    ]);
  });

  it("arma una fila por clave de la unión", () => {
    const filas = filasDeSpecs([GUITARRA_A, GUITARRA_B]);
    expect(filas.map((f) => f.clave)).toEqual(unionDeSpecs([GUITARRA_A, GUITARRA_B]));
  });
});

/* ============ FILAS IGUALES VS CON DIFERENCIAS ============ */

describe("sonIguales", () => {
  it("marca como iguales los valores idénticos", () => {
    expect(sonIguales(["Caoba", "Caoba", "Caoba"])).toBe(true);
  });

  it("marca como distinto un solo valor diferente", () => {
    expect(sonIguales(["Caoba", "Caoba", "Abeto"])).toBe(false);
  });

  it("un ausente nunca es igual a un valor presente", () => {
    expect(sonIguales(["TP-3G", null])).toBe(false);
  });

  it("dos ausentes son iguales entre sí", () => {
    expect(sonIguales([null, null])).toBe(true);
  });

  it("compara de forma exacta: mayúsculas y espacios cuentan", () => {
    expect(sonIguales(["Caoba", "caoba"])).toBe(false);
    expect(sonIguales(["Caoba", "Caoba "])).toBe(false);
  });
});

describe("filasComparacion", () => {
  it("detecta la fila igual y las filas con diferencias", () => {
    const filas = filasDeSpecs([GUITARRA_A, GUITARRA_B]);
    const porClave = Object.fromEntries(filas.map((f) => [f.clave, f.iguales]));

    expect(porClave["Mástil"]).toBe(true); // Caoba en las dos
    expect(porClave["Cuerpo"]).toBe(false);
    expect(porClave["Tapa"]).toBe(false);
    expect(porClave["Electrónica"]).toBe(false); // presente en una sola
  });

  it("arranca con marca, precio y estado antes de las specs", () => {
    const filas = filasComparacion([GUITARRA_A, GUITARRA_B]);
    expect(filas.slice(0, 3).map((f) => f.clave)).toEqual([
      "Marca",
      "Precio",
      "Estado",
    ]);
  });

  it("sin precio publicado la fila dice 'Consultar precio' y no marca diferencia", () => {
    const filas = filasComparacion([GUITARRA_A, GUITARRA_B]);
    const precio = filas.find((f) => f.clave === "Precio");

    expect(precio?.valores).toEqual(["Consultar precio", "Consultar precio"]);
    expect(precio?.iguales).toBe(true);
  });

  it("dos marcas distintas dan una fila con diferencias", () => {
    const filas = filasComparacion([GUITARRA_A, GUITARRA_C]);
    expect(filas.find((f) => f.clave === "Marca")?.iguales).toBe(false);
  });

  it("contarDiferencias cuenta solo las filas que no coinciden", () => {
    const filas = filasComparacion([GUITARRA_A, GUITARRA_B]);
    const distintas = filas.filter((f) => !f.iguales).length;
    expect(contarDiferencias(filas)).toBe(distintas);
  });
});

/* ============ PARSEO DEL PARÁMETRO p ============ */

describe("slugsDeParam", () => {
  it("sin parámetro devuelve lista vacía", () => {
    expect(slugsDeParam(undefined)).toEqual([]);
    expect(slugsDeParam("")).toEqual([]);
  });

  it("separa por coma y recorta espacios", () => {
    expect(slugsDeParam(" a , b ")).toEqual(["a", "b"]);
  });

  it("descarta duplicados conservando el orden", () => {
    expect(slugsDeParam("a,b,a")).toEqual(["a", "b"]);
  });

  it("con la clave repetida en la URL se queda con el primer valor", () => {
    expect(slugsDeParam(["a,b", "c"])).toEqual(["a", "b"]);
  });
});

describe("parseComparar", () => {
  const parse = (p?: string | string[]) =>
    parseComparar(p === undefined ? {} : { p }, UNIVERSO);

  it("sin parámetro no devuelve productos ni categoría", () => {
    const r = parse();
    expect(r.productos).toEqual([]);
    expect(r.categoria).toBeNull();
    expect(r.huboDescartes).toBe(false);
  });

  it("resuelve los slugs válidos en el orden de la URL", () => {
    const r = parse("guitarra-b,guitarra-a");
    expect(r.productos.map((p) => p.slug)).toEqual(["guitarra-b", "guitarra-a"]);
    expect(r.categoria).toBe("guitarras");
  });

  it("ignora los slugs inexistentes y sigue con los válidos", () => {
    const r = parse("guitarra-a,no-existe,guitarra-b");
    expect(r.productos.map((p) => p.slug)).toEqual(["guitarra-a", "guitarra-b"]);
    expect(r.descartes.inexistentes).toEqual(["no-existe"]);
    expect(r.huboDescartes).toBe(true);
  });

  it("si todos los slugs son inexistentes queda vacío y sin categoría", () => {
    const r = parse("no-existe,tampoco");
    expect(r.productos).toEqual([]);
    expect(r.categoria).toBeNull();
    expect(r.descartes.inexistentes).toEqual(["no-existe", "tampoco"]);
  });

  it("recorta en el máximo y registra los que sobran", () => {
    const r = parse("guitarra-a,guitarra-b,guitarra-c,guitarra-d");
    expect(r.productos).toHaveLength(MAX_COMPARAR);
    expect(r.productos.map((p) => p.slug)).toEqual([
      "guitarra-a",
      "guitarra-b",
      "guitarra-c",
    ]);
    expect(r.descartes.excedentes).toEqual(["guitarra-d"]);
  });

  it("descarta los productos de otra categoría que la del primero", () => {
    const r = parse("guitarra-a,pedal,guitarra-b");
    expect(r.productos.map((p) => p.slug)).toEqual(["guitarra-a", "guitarra-b"]);
    expect(r.descartes.otraCategoria).toEqual(["pedal"]);
    expect(r.categoria).toBe("guitarras");
  });

  it("la categoría la fija el primer producto válido, no el más frecuente", () => {
    const r = parse("pedal,guitarra-a,guitarra-b");
    expect(r.categoria).toBe("efectos");
    expect(r.productos.map((p) => p.slug)).toEqual(["pedal"]);
    expect(r.descartes.otraCategoria).toEqual(["guitarra-a", "guitarra-b"]);
  });

  it("un slug inexistente al principio no fija categoría: manda el primero válido", () => {
    const r = parse("no-existe,pedal,guitarra-a");
    expect(r.categoria).toBe("efectos");
    expect(r.descartes.inexistentes).toEqual(["no-existe"]);
  });

  it("descarta duplicados antes de contar contra el máximo", () => {
    const r = parse("guitarra-a,guitarra-a,guitarra-b,guitarra-c");
    expect(r.productos.map((p) => p.slug)).toEqual([
      "guitarra-a",
      "guitarra-b",
      "guitarra-c",
    ]);
    expect(r.descartes.excedentes).toEqual([]);
  });
});

describe("parseSoloDiferencias", () => {
  it("solo dif=1 lo activa", () => {
    expect(parseSoloDiferencias({ dif: "1" })).toBe(true);
    expect(parseSoloDiferencias({ dif: "0" })).toBe(false);
    expect(parseSoloDiferencias({ dif: "true" })).toBe(false);
    expect(parseSoloDiferencias({})).toBe(false);
  });
});

describe("hrefComparar", () => {
  it("escribe los slugs separados por coma, sin escapar", () => {
    expect(hrefComparar(["a", "b"])).toBe("/comparar?p=a,b");
  });

  it("suma dif=1 cuando el modo está activo", () => {
    expect(hrefComparar(["a", "b"], true)).toBe("/comparar?p=a,b&dif=1");
  });

  it("sin slugs devuelve la ruta pelada", () => {
    expect(hrefComparar([])).toBe("/comparar");
  });

  it("lo que escribe se puede volver a leer con parseComparar", () => {
    const href = hrefComparar(["guitarra-a", "guitarra-b"]);
    const p = new URL(href, "https://x").searchParams.get("p") as string;
    expect(parseComparar({ p }, UNIVERSO).productos.map((x) => x.slug)).toEqual([
      "guitarra-a",
      "guitarra-b",
    ]);
  });
});

/* ============ SELECCIÓN ============ */

describe("alternar", () => {
  it("agrega el primer producto y fija la categoría", () => {
    const r = alternar(SELECCION_VACIA, GUITARRA_A);
    expect(r.tipo).toBe("agregado");
    expect(r.seleccion).toEqual({ slugs: ["guitarra-a"], categoria: "guitarras" });
  });

  it("quita el producto que ya estaba", () => {
    const r = alternar(seleccionDe(GUITARRA_A, GUITARRA_B), GUITARRA_A);
    expect(r.tipo).toBe("quitado");
    expect(r.seleccion.slugs).toEqual(["guitarra-b"]);
  });

  it("agregar un cuarto no lo agrega y avisa del límite", () => {
    const actual = seleccionDe(GUITARRA_A, GUITARRA_B, GUITARRA_C);
    const r = alternar(actual, GUITARRA_D);

    expect(r.tipo).toBe("limite");
    expect(r.seleccion).toEqual(actual);
    expect(r.tipo === "limite" && r.mensaje).toBe("Podés comparar hasta 3");
  });

  it("no reemplaza en silencio al llegar al límite", () => {
    const actual = seleccionDe(GUITARRA_A, GUITARRA_B, GUITARRA_C);
    expect(alternar(actual, GUITARRA_D).seleccion.slugs).toEqual(actual.slugs);
  });

  it("agregar de otra categoría NO muta el estado y pide confirmación", () => {
    const actual = seleccionDe(GUITARRA_A);
    const r = alternar(actual, PEDAL);

    expect(r.tipo).toBe("otra-categoria");
    // Misma selección, sin vaciar ni sumar: la decisión es del usuario.
    expect(r.seleccion).toEqual(actual);
    expect(r.seleccion.slugs).toEqual(["guitarra-a"]);
    expect(r.seleccion.categoria).toBe("guitarras");
    expect(r.tipo === "otra-categoria" && r.producto).toBe(PEDAL);
  });

  it("el choque de categoría gana sobre el límite: el mensaje útil es ese", () => {
    const actual = seleccionDe(GUITARRA_A, GUITARRA_B, GUITARRA_C);
    const r = alternar(actual, PEDAL);
    expect(r.tipo).toBe("otra-categoria");
    expect(r.seleccion).toEqual(actual);
  });

  it("con la selección vacía cualquier categoría entra sin preguntar", () => {
    expect(alternar(SELECCION_VACIA, PEDAL).tipo).toBe("agregado");
  });

  it("no muta el objeto de selección recibido", () => {
    const actual = seleccionDe(GUITARRA_A);
    alternar(actual, GUITARRA_B);
    expect(actual.slugs).toEqual(["guitarra-a"]);
  });
});

describe("quitar", () => {
  it("quitar el último libera la categoría", () => {
    expect(quitar(seleccionDe(GUITARRA_A), "guitarra-a")).toEqual({
      slugs: [],
      categoria: null,
    });
  });

  it("quitar uno de dos conserva la categoría", () => {
    const r = quitar(seleccionDe(GUITARRA_A, GUITARRA_B), "guitarra-a");
    expect(r).toEqual({ slugs: ["guitarra-b"], categoria: "guitarras" });
  });

  it("quitar un slug que no está deja todo igual", () => {
    const actual = seleccionDe(GUITARRA_A);
    expect(quitar(actual, "ninguno")).toEqual(actual);
  });
});

describe("reemplazarPor", () => {
  it("deja solo el producto confirmado y su categoría", () => {
    expect(reemplazarPor(PEDAL)).toEqual({ slugs: ["pedal"], categoria: "efectos" });
  });
});

describe("sanearSeleccion", () => {
  it("descarta lo inexistente, lo duplicado y lo de otra categoría", () => {
    const r = sanearSeleccion(
      ["guitarra-a", "guitarra-a", "no-existe", "pedal", "guitarra-b"],
      UNIVERSO,
    );
    expect(r).toEqual({ slugs: ["guitarra-a", "guitarra-b"], categoria: "guitarras" });
  });

  it("recorta al máximo de 3", () => {
    const r = sanearSeleccion(
      ["guitarra-a", "guitarra-b", "guitarra-c", "guitarra-d"],
      UNIVERSO,
    );
    expect(r.slugs).toHaveLength(MAX_COMPARAR);
  });

  it("tolera basura del storage sin romper", () => {
    expect(sanearSeleccion(null, UNIVERSO)).toEqual(SELECCION_VACIA);
    expect(sanearSeleccion("guitarra-a", UNIVERSO)).toEqual(SELECCION_VACIA);
    expect(sanearSeleccion([1, {}, "guitarra-a"], UNIVERSO)).toEqual({
      slugs: ["guitarra-a"],
      categoria: "guitarras",
    });
  });
});
