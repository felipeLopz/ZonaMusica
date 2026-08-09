import { describe, expect, it } from "vitest";
import type { Producto } from "@/lib/types";
import type { DiaHorario } from "@/lib/config";
import {
  agregar,
  cambiarCantidad,
  CONSULTA_VACIA,
  estaEnConsulta,
  MAX_CONSULTA,
  quitar,
  resolverLineas,
  sanearConsulta,
  type ItemConsulta,
  type LineaConsulta,
} from "@/lib/consulta/consulta";
import {
  franjasDeConsulta,
  FRANJA_CUALQUIERA,
  etiquetaDeFranja,
} from "@/lib/consulta/horarios";
import {
  construirMensaje,
  LIMITE_MENSAJE,
  normalizarDatos,
  type DatosConsulta,
} from "@/lib/consulta/mensaje";

/* ============ FIXTURES ============ */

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

const GUITARRA = producto({
  slug: "takamine-gln12e-ns",
  nombre: "Takamine GLN12E NS",
  marca: "Takamine",
});
const PEDAL = producto({ slug: "nux-mg-30", nombre: "NUX MG-30", marca: "NUX" });
const CON_PRECIO = producto({
  slug: "con-precio",
  nombre: "Yamaha PSR-SX720",
  marca: "Yamaha",
  precio: 4160000,
});

const UNIVERSO = [GUITARRA, PEDAL, CON_PRECIO];

const linea = (p: Producto, cantidad = 1): LineaConsulta => ({
  producto: p,
  cantidad,
});

const DATOS: DatosConsulta = {
  nombre: "Juan Pérez",
  telefono: "261 555 1234",
  entrega: "retiro",
  franja: "Tarde (13 a 16)",
};

/* ============ ESTADO ============ */

describe("agregar", () => {
  it("agrega el primer producto con cantidad 1", () => {
    const r = agregar(CONSULTA_VACIA, "a");
    expect(r.tipo).toBe("agregado");
    expect(r.items).toEqual([{ slug: "a", cantidad: 1 }]);
  });

  it("respeta la cantidad pedida", () => {
    expect(agregar(CONSULTA_VACIA, "a", 3).items).toEqual([{ slug: "a", cantidad: 3 }]);
  });

  it("agregar algo que ya está suma cantidad en vez de duplicar", () => {
    const r = agregar([{ slug: "a", cantidad: 2 }], "a", 3);
    expect(r.tipo).toBe("sumado");
    expect(r.items).toEqual([{ slug: "a", cantidad: 5 }]);
  });

  it("conserva el orden en que se fueron agregando", () => {
    let items: ItemConsulta[] = CONSULTA_VACIA;
    items = agregar(items, "a").items;
    items = agregar(items, "b").items;
    items = agregar(items, "c").items;
    expect(items.map((i) => i.slug)).toEqual(["a", "b", "c"]);
  });

  it("no agrega el producto 16 y avisa del tope", () => {
    const llena = Array.from({ length: MAX_CONSULTA }, (_, i) => ({
      slug: `p${i}`,
      cantidad: 1,
    }));
    const r = agregar(llena, "uno-mas");

    expect(r.tipo).toBe("limite");
    expect(r.items).toEqual(llena);
    expect(r.items).toHaveLength(MAX_CONSULTA);
    expect(r.tipo === "limite" && r.mensaje).toBe("Podés consultar hasta 15 productos");
  });

  it("con la lista llena igual deja sumar unidades de algo que ya está", () => {
    const llena = Array.from({ length: MAX_CONSULTA }, (_, i) => ({
      slug: `p${i}`,
      cantidad: 1,
    }));
    const r = agregar(llena, "p0");

    expect(r.tipo).toBe("sumado");
    expect(r.items[0]).toEqual({ slug: "p0", cantidad: 2 });
    expect(r.items).toHaveLength(MAX_CONSULTA);
  });

  it("no muta la lista recibida", () => {
    const original: ItemConsulta[] = [{ slug: "a", cantidad: 1 }];
    agregar(original, "b");
    expect(original).toEqual([{ slug: "a", cantidad: 1 }]);
  });
});

describe("quitar y cambiarCantidad", () => {
  const items: ItemConsulta[] = [
    { slug: "a", cantidad: 2 },
    { slug: "b", cantidad: 1 },
  ];

  it("quita el producto indicado y deja el resto", () => {
    expect(quitar(items, "a")).toEqual([{ slug: "b", cantidad: 1 }]);
  });

  it("quitar algo que no está deja todo igual", () => {
    expect(quitar(items, "z")).toEqual(items);
  });

  it("cambia la cantidad de un producto", () => {
    expect(cambiarCantidad(items, "a", 7)).toEqual([
      { slug: "a", cantidad: 7 },
      { slug: "b", cantidad: 1 },
    ]);
  });

  it("bajar a 0 equivale a quitarlo", () => {
    expect(cambiarCantidad(items, "a", 0)).toEqual([{ slug: "b", cantidad: 1 }]);
  });

  it("una cantidad negativa también lo quita", () => {
    expect(cambiarCantidad(items, "a", -3)).toEqual([{ slug: "b", cantidad: 1 }]);
  });

  it("estaEnConsulta responde por slug", () => {
    expect(estaEnConsulta(items, "a")).toBe(true);
    expect(estaEnConsulta(items, "z")).toBe(false);
  });
});

describe("sanearConsulta", () => {
  it("descarta los slugs que ya no están en el catálogo", () => {
    const r = sanearConsulta(
      [
        { slug: "takamine-gln12e-ns", cantidad: 2 },
        { slug: "producto-borrado", cantidad: 1 },
        { slug: "nux-mg-30", cantidad: 1 },
      ],
      UNIVERSO,
    );
    expect(r.map((i) => i.slug)).toEqual(["takamine-gln12e-ns", "nux-mg-30"]);
  });

  it("si ningún slug existe devuelve la lista vacía", () => {
    expect(sanearConsulta([{ slug: "fantasma", cantidad: 1 }], UNIVERSO)).toEqual([]);
  });

  it("descarta duplicados", () => {
    const r = sanearConsulta(
      [
        { slug: "nux-mg-30", cantidad: 1 },
        { slug: "nux-mg-30", cantidad: 5 },
      ],
      UNIVERSO,
    );
    expect(r).toEqual([{ slug: "nux-mg-30", cantidad: 1 }]);
  });

  it("recorta al tope de 15", () => {
    const muchos = Array.from({ length: 20 }, () => ({
      slug: "nux-mg-30",
      cantidad: 1,
    }));
    // Todos duplicados: queda uno. El tope se prueba con slugs distintos.
    expect(sanearConsulta(muchos, UNIVERSO)).toHaveLength(1);

    const universoGrande = Array.from({ length: 20 }, (_, i) =>
      producto({ slug: `p${i}` }),
    );
    const veinte = universoGrande.map((p) => ({ slug: p.slug, cantidad: 1 }));
    expect(sanearConsulta(veinte, universoGrande)).toHaveLength(MAX_CONSULTA);
  });

  it("acota cantidades absurdas y no numéricas", () => {
    const r = sanearConsulta(
      [
        { slug: "nux-mg-30", cantidad: 99999 },
        { slug: "con-precio", cantidad: "muchas" },
      ],
      UNIVERSO,
    );
    expect(r[0].cantidad).toBe(99);
    expect(r[1].cantidad).toBe(1);
  });

  it("tolera basura del storage sin romper", () => {
    expect(sanearConsulta(null, UNIVERSO)).toEqual([]);
    expect(sanearConsulta("nux-mg-30", UNIVERSO)).toEqual([]);
    expect(sanearConsulta([1, null, "x", {}], UNIVERSO)).toEqual([]);
  });
});

describe("resolverLineas", () => {
  it("resuelve los productos en el orden guardado", () => {
    const lineas = resolverLineas(
      [
        { slug: "nux-mg-30", cantidad: 2 },
        { slug: "takamine-gln12e-ns", cantidad: 1 },
      ],
      UNIVERSO,
    );
    expect(lineas.map((l) => l.producto.slug)).toEqual([
      "nux-mg-30",
      "takamine-gln12e-ns",
    ]);
    expect(lineas[0].cantidad).toBe(2);
  });

  it("ignora los slugs inexistentes en vez de romper", () => {
    const lineas = resolverLineas(
      [
        { slug: "fantasma", cantidad: 1 },
        { slug: "nux-mg-30", cantidad: 1 },
      ],
      UNIVERSO,
    );
    expect(lineas).toHaveLength(1);
  });
});

/* ============ FRANJAS HORARIAS ============ */

const HORARIO_REAL: DiaHorario[] = [
  { dia: "MO", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "TU", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "WE", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "TH", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "FR", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "SA", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "SU", franjas: [] },
];

describe("franjasDeConsulta", () => {
  it("con el horario real del comercio da mañana, tarde y última hora", () => {
    expect(franjasDeConsulta(HORARIO_REAL).map((f) => f.etiqueta)).toEqual([
      "Mañana (10 a 13)",
      "Tarde (13 a 16)",
      "Última hora (16 a 19)",
      "Cualquier horario",
    ]);
  });

  it("no repite la franja por cada día que la comparte", () => {
    // Seis días con el mismo horario tienen que dar tres bloques, no 18.
    expect(franjasDeConsulta(HORARIO_REAL)).toHaveLength(4);
  });

  it("'Cualquier horario' va siempre al final", () => {
    const franjas = franjasDeConsulta(HORARIO_REAL);
    expect(franjas[franjas.length - 1]).toEqual(FRANJA_CUALQUIERA);
  });

  it("los días cerrados no aportan bloques", () => {
    const soloDomingoCerrado = franjasDeConsulta(HORARIO_REAL);
    const todoCerrado = franjasDeConsulta([{ dia: "SU", franjas: [] }]);
    expect(soloDomingoCerrado).toHaveLength(4);
    expect(todoCerrado).toEqual([FRANJA_CUALQUIERA]);
  });

  it("si el comercio cambia a horario cortado salen bloques por franja", () => {
    const cortado: DiaHorario[] = [
      {
        dia: "MO",
        franjas: [
          { abre: "09:00", cierra: "13:00" },
          { abre: "17:00", cierra: "21:00" },
        ],
      },
    ];
    // 4 horas se parten en dos bloques de 2, no en uno de 3 y una cola de 1.
    expect(franjasDeConsulta(cortado).map((f) => f.id)).toEqual([
      "9-11",
      "11-13",
      "17-19",
      "19-21",
      "cualquiera",
    ]);
  });

  it("una franja corta queda en un solo bloque", () => {
    const corto: DiaHorario[] = [
      { dia: "MO", franjas: [{ abre: "10:00", cierra: "12:00" }] },
    ];
    expect(franjasDeConsulta(corto).map((f) => f.etiqueta)).toEqual([
      "Mañana (10 a 12)",
      "Cualquier horario",
    ]);
  });

  it("formatea las medias horas sin ceros colgando", () => {
    const conMedia: DiaHorario[] = [
      { dia: "MO", franjas: [{ abre: "09:30", cierra: "12:30" }] },
    ];
    expect(franjasDeConsulta(conMedia)[0].etiqueta).toBe("Mañana (9:30 a 12:30)");
  });

  it("etiquetaDeFranja traduce un id y devuelve null si no existe", () => {
    expect(etiquetaDeFranja("13-16", HORARIO_REAL)).toBe("Tarde (13 a 16)");
    expect(etiquetaDeFranja("22-23", HORARIO_REAL)).toBeNull();
  });
});

/* ============ MENSAJE DE WHATSAPP ============ */

describe("construirMensaje", () => {
  it("un solo producto, sin precio", () => {
    const r = construirMensaje([linea(GUITARRA)], DATOS);
    expect(r.tipo).toBe("ok");
    expect(r.tipo === "ok" && r.texto).toBe(
      [
        "Hola Zona Música! Quería consultar por estos productos:",
        "",
        "1. Takamine GLN12E NS (Takamine) — 1 unidad",
        "",
        "Nombre: Juan Pérez",
        "Teléfono: 261 555 1234",
        "Retiro en el local",
        "Horario preferido: Tarde (13 a 16)",
      ].join("\n"),
    );
  });

  it("varios productos se numeran en orden", () => {
    const r = construirMensaje([linea(GUITARRA), linea(PEDAL, 2)], DATOS);
    expect(r.tipo === "ok" && r.texto).toContain("1. Takamine GLN12E NS (Takamine) — 1 unidad");
    expect(r.tipo === "ok" && r.texto).toContain("2. NUX MG-30 (NUX) — 2 unidades");
  });

  it("cantidad 1 dice 'unidad' y más de 1 dice 'unidades'", () => {
    const uno = construirMensaje([linea(PEDAL, 1)], DATOS);
    const dos = construirMensaje([linea(PEDAL, 2)], DATOS);
    expect(uno.tipo === "ok" && uno.texto).toContain("— 1 unidad");
    expect(dos.tipo === "ok" && dos.texto).toContain("— 2 unidades");
  });

  it("con precio publicado lo agrega al renglón", () => {
    const r = construirMensaje([linea(CON_PRECIO)], DATOS);
    expect(r.tipo === "ok" && r.texto).toContain("Yamaha PSR-SX720 (Yamaha) — 1 unidad — $");
  });

  it("sin precio no escribe nada, ni 'consultar precio'", () => {
    const r = construirMensaje([linea(GUITARRA)], DATOS);
    expect(r.tipo === "ok" && r.texto.toLowerCase()).not.toContain("consultar precio");
    expect(r.tipo === "ok" && r.texto).toContain("(Takamine) — 1 unidad\n");
  });

  it("con envío pone la dirección en vez del retiro", () => {
    const r = construirMensaje(
      [linea(GUITARRA)],
      { ...DATOS, entrega: "envio", direccion: "San Martín 123, Godoy Cruz" },
      { haceEnvios: true },
    );
    expect(r.tipo === "ok" && r.texto).toContain("Envío a: San Martín 123, Godoy Cruz");
    expect(r.tipo === "ok" && r.texto).not.toContain("Retiro en el local");
  });

  it("el enlace lleva el texto codificado", () => {
    const r = construirMensaje([linea(GUITARRA)], DATOS);
    expect(r.tipo === "ok" && r.link.startsWith("https://wa.me/")).toBe(true);
    expect(r.tipo === "ok" && r.link).toContain(encodeURIComponent("Juan Pérez"));
    expect(r.tipo === "ok" && r.link).not.toContain(" ");
  });

  it("el teléfono va siempre: es obligatorio", () => {
    const r = construirMensaje([linea(GUITARRA)], DATOS);
    expect(r.tipo === "ok" && r.texto).toContain("Teléfono: 261 555 1234");
  });

  it("el email aparece solo si lo cargaron", () => {
    const con = construirMensaje([linea(GUITARRA)], {
      ...DATOS,
      email: "juan@ejemplo.com",
    });
    expect(con.tipo === "ok" && con.texto).toContain("Email: juan@ejemplo.com");
  });

  it("sin email no deja una línea 'Email:' vacía", () => {
    const sin = construirMensaje([linea(GUITARRA)], DATOS);
    expect(sin.tipo === "ok" && sin.texto).not.toContain("Email");
  });

  it("un email en blanco cuenta como no cargado", () => {
    const r = construirMensaje([linea(GUITARRA)], { ...DATOS, email: "   " });
    expect(r.tipo === "ok" && r.texto).not.toContain("Email");
  });
});

describe("construirMensaje: límite de largo", () => {
  const largo = (n: number, nombre: string) =>
    Array.from({ length: n }, (_, i) =>
      linea(producto({ slug: `p${i}`, nombre: `${nombre} ${i}`, marca: "MarcaLarga" })),
    );

  it("un mensaje que entra usa el formato completo, con marcas", () => {
    const r = construirMensaje(largo(3, "Producto"), DATOS);
    expect(r.tipo === "ok" && r.formato).toBe("completo");
    expect(r.tipo === "ok" && r.texto).toContain("(MarcaLarga)");
  });

  /* El límite se calibra midiendo el mensaje, en vez de clavar un número
     mágico que se rompe al tocar una palabra del fixture: se pide uno menos
     que el largo del formato completo, así el corto es la única salida. */
  function limiteQueFuerzaElCorto(lineas: LineaConsulta[]): number {
    const completo = construirMensaje(lineas, DATOS, { limite: Infinity });
    if (completo.tipo !== "ok") throw new Error("el fixture ya no entra en completo");
    return completo.largo - 1;
  }

  it("si no entra, cae al formato corto y saca las marcas", () => {
    const lineas = largo(15, "Producto con un nombre bastante largo");
    const r = construirMensaje(lineas, DATOS, {
      limite: limiteQueFuerzaElCorto(lineas),
    });

    expect(r.tipo).toBe("ok");
    expect(r.tipo === "ok" && r.formato).toBe("corto");
    expect(r.tipo === "ok" && r.texto).not.toContain("(MarcaLarga)");
    expect(r.tipo === "ok" && r.texto).toContain("— 1 unidad");
  });

  it("el formato corto sigue respetando el límite pedido", () => {
    const lineas = largo(15, "Nombre largo");
    const limite = limiteQueFuerzaElCorto(lineas);
    const r = construirMensaje(lineas, DATOS, { limite });

    expect(r.tipo).toBe("ok");
    expect(r.tipo === "ok" && r.largo).toBeLessThanOrEqual(limite);
  });

  it("si ni el corto entra, devuelve el aviso en vez de un enlace roto", () => {
    const r = construirMensaje(largo(15, "Producto"), DATOS, { limite: 120 });
    expect(r.tipo).toBe("demasiado-largo");
    expect(r.tipo === "demasiado-largo" && r.aviso).toContain("muy larga");
    expect(r).not.toHaveProperty("link");
  });

  it("una consulta de 15 productos reales entra con el límite de 1800", () => {
    const lineas = largo(MAX_CONSULTA, "Takamine GLN12E NS");
    const r = construirMensaje(lineas, DATOS);
    expect(r.tipo).toBe("ok");
    expect(r.tipo === "ok" && r.largo).toBeLessThanOrEqual(LIMITE_MENSAJE);
  });

  /*
    Los campos nuevos (teléfono siempre, email opcional, dirección con envío)
    alargan el mensaje. El peor caso realista tiene que seguir entrando en
    1800 sin caer al formato corto: si cayera, el comercio dejaría de recibir
    marcas y precios justo en la consulta más grande.
  */
  it("el peor caso —15 productos, envío y todos los campos— entra en 1800", () => {
    const r = construirMensaje(largo(MAX_CONSULTA, "Takamine GLN12E NS"), {
      nombre: "María de los Ángeles Rodríguez Gutiérrez",
      telefono: "+54 9 261 555 1234",
      email: "maria.rodriguez.gutierrez@correoexcesivamentelargo.com.ar",
      entrega: "envio",
      direccion: "Avenida San Martín 1234, Piso 7 Depto B, Godoy Cruz, Mendoza",
      franja: "Última hora (16 a 19)",
    }, { haceEnvios: true });

    expect(r.tipo).toBe("ok");
    expect(r.tipo === "ok" && r.largo).toBeLessThanOrEqual(LIMITE_MENSAJE);
  });

  it("al recortar al formato corto, el email es lo primero que sale", () => {
    const lineas = largo(15, "Producto con un nombre bastante largo");
    const conEmail = { ...DATOS, email: "alguien@ejemplo.com" };
    const completo = construirMensaje(lineas, conEmail, { limite: Infinity });
    if (completo.tipo !== "ok") throw new Error("el fixture ya no entra en completo");

    const r = construirMensaje(lineas, conEmail, { limite: completo.largo - 1 });

    expect(r.tipo === "ok" && r.formato).toBe("corto");
    // El teléfono se queda: es por donde el comercio contesta.
    expect(r.tipo === "ok" && r.texto).toContain("Teléfono:");
    expect(r.tipo === "ok" && r.texto).not.toContain("alguien@ejemplo.com");
  });
});

describe("normalizarDatos: HACE_ENVIOS", () => {
  const conEnvio: DatosConsulta = {
    nombre: "Ana",
    telefono: "261 555 9876",
    email: "ana@ejemplo.com",
    entrega: "envio",
    direccion: "San Martín 123",
    franja: "Cualquier horario",
  };

  it("con envíos habilitados deja los datos como están", () => {
    expect(normalizarDatos(conEnvio, true)).toEqual(conEnvio);
  });

  it("con envíos deshabilitados fuerza retiro y borra la dirección", () => {
    const r = normalizarDatos(conEnvio, false);
    expect(r.entrega).toBe("retiro");
    expect(r.direccion).toBeUndefined();
  });

  it("sacar el envío no se lleva puestos los datos de contacto", () => {
    const r = normalizarDatos(conEnvio, false);
    expect(r.nombre).toBe("Ana");
    expect(r.telefono).toBe("261 555 9876");
    expect(r.email).toBe("ana@ejemplo.com");
  });

  it("con envíos deshabilitados el mensaje nunca dice 'Envío a'", () => {
    // Aunque el estado del formulario venga viejo o manipulado.
    const r = construirMensaje([linea(GUITARRA)], conEnvio, { haceEnvios: false });
    expect(r.tipo === "ok" && r.texto).toContain("Retiro en el local");
    expect(r.tipo === "ok" && r.texto).not.toContain("Envío a");
    expect(r.tipo === "ok" && r.texto).not.toContain("San Martín 123");
  });
});
