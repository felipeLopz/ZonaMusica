import { HACE_ENVIOS, waLink } from "@/lib/config";
import { formatearPrecio } from "@/lib/formato";
import type { LineaConsulta } from "@/lib/consulta/consulta";

/**
 * Armado del mensaje de WhatsApp de la consulta. Función pura: recibe las
 * líneas y los datos del formulario, devuelve el texto y el enlace.
 *
 * La voz es la misma que el resto del sitio (ver lib/mensajes.ts): lo
 * escribe el cliente, no el comercio, arranca con "Hola Zona Música!" y
 * tutea.
 */

/**
 * Tope práctico del mensaje YA CODIFICADO. Las URLs de wa.me no tienen un
 * límite documentado, pero pasado cierto largo WhatsApp trunca el texto o
 * el enlace directamente no abre. 1800 deja aire para el resto de la URL
 * sin acercarse a los límites de los navegadores.
 */
export const LIMITE_MENSAJE = 1800;

export type Entrega = "retiro" | "envio";

export type DatosConsulta = {
  /** Nombre y apellido, en un solo campo */
  nombre: string;
  /** Obligatorio: es por dónde contesta el comercio si WhatsApp falla */
  telefono: string;
  /** Opcional de verdad: puede venir vacío o no venir */
  email?: string;
  entrega: Entrega;
  /** Solo cuando entrega === "envio" */
  direccion?: string;
  /** La etiqueta de la franja, ya legible: "Tarde (13 a 16)" */
  franja: string;
};

export type ResultadoMensaje =
  | {
      tipo: "ok";
      texto: string;
      link: string;
      /** "completo" incluye marcas y precios; "corto" solo nombres */
      formato: "completo" | "corto";
      /** Largo del texto codificado, para poder verificarlo */
      largo: number;
    }
  | {
      tipo: "demasiado-largo";
      largo: number;
      aviso: string;
    };

export const MSJ_DEMASIADO_LARGO =
  "La consulta quedó muy larga para entrar en un solo mensaje de WhatsApp. " +
  "Sacá algunos productos y mandá esta primero: después podés volver y " +
  "consultar por el resto.";

/**
 * Si el comercio no hace envíos, no hay opción de envío ni dirección que
 * valga: se fuerza retiro. Va acá y no en el componente para que el mensaje
 * nunca pueda decir "Envío a:" con HACE_ENVIOS en false, ni siquiera con un
 * estado de formulario viejo o manipulado.
 */
export function normalizarDatos(
  datos: DatosConsulta,
  haceEnvios: boolean = HACE_ENVIOS,
): DatosConsulta {
  if (haceEnvios) return datos;
  // Se conservan nombre, teléfono y email; lo que se descarta es la entrega
  // a domicilio y la dirección, que es lo que no existe sin envíos.
  return {
    nombre: datos.nombre,
    telefono: datos.telefono,
    email: datos.email,
    entrega: "retiro",
    franja: datos.franja,
  };
}

function unidades(cantidad: number): string {
  return cantidad === 1 ? "1 unidad" : `${cantidad} unidades`;
}

function lineaCompleta(linea: LineaConsulta, indice: number): string {
  const { producto, cantidad } = linea;
  // Sin precio publicado no se escribe nada: poner "consultar precio" en
  // cada renglón es ruido, y el comercio ya sabe cuáles no tienen precio.
  const precio =
    producto.precio !== undefined ? ` — ${formatearPrecio(producto.precio)}` : "";
  return `${indice + 1}. ${producto.nombre} (${producto.marca}) — ${unidades(cantidad)}${precio}`;
}

function lineaCorta(linea: LineaConsulta, indice: number): string {
  return `${indice + 1}. ${linea.producto.nombre} — ${unidades(linea.cantidad)}`;
}

/**
 * El formato "corto" recorta por dos lados: en los productos saca marca y
 * precio, y en los datos saca el email. Es lo que se manda cuando el
 * completo no entra en el largo máximo de la URL.
 */
function armarTexto(
  lineas: LineaConsulta[],
  datos: DatosConsulta,
  formato: "completo" | "corto",
): string {
  const items = lineas
    .map((linea, i) => (formato === "completo" ? lineaCompleta : lineaCorta)(linea, i))
    .join("\n");

  const entrega =
    datos.entrega === "envio" && datos.direccion
      ? `Envío a: ${datos.direccion}`
      : "Retiro en el local";

  /*
    El email va solo si lo cargaron: es opcional, y una línea "Email:" vacía
    ocupa lugar en un mensaje que tiene tope de largo y encima le dice al
    comercio algo que no es cierto.

    El formato corto además lo saca del todo: cuando hay que recortar, el
    teléfono alcanza para contestar y el email es lo primero que sobra.
  */
  const contacto = [`Nombre: ${datos.nombre}`, `Teléfono: ${datos.telefono}`];
  if (formato === "completo" && datos.email?.trim()) {
    contacto.push(`Email: ${datos.email.trim()}`);
  }

  return [
    "Hola Zona Música! Quería consultar por estos productos:",
    "",
    items,
    "",
    ...contacto,
    entrega,
    `Horario preferido: ${datos.franja}`,
  ].join("\n");
}

function largoCodificado(texto: string): number {
  return encodeURIComponent(texto).length;
}

/**
 * Arma el mensaje y verifica que entre en la URL ANTES de generar el
 * enlace. Si el formato completo no entra, prueba el corto (sin marcas ni
 * precios). Si tampoco, devuelve un aviso para mostrarle a la persona.
 * Nunca devuelve un enlace que vaya a fallar en silencio.
 */
export function construirMensaje(
  lineas: LineaConsulta[],
  datos: DatosConsulta,
  opciones: { limite?: number; haceEnvios?: boolean } = {},
): ResultadoMensaje {
  const limite = opciones.limite ?? LIMITE_MENSAJE;
  const datosSanos = normalizarDatos(datos, opciones.haceEnvios);

  for (const formato of ["completo", "corto"] as const) {
    const texto = armarTexto(lineas, datosSanos, formato);
    const largo = largoCodificado(texto);
    if (largo <= limite) {
      return { tipo: "ok", texto, link: waLink(texto), formato, largo };
    }
  }

  return {
    tipo: "demasiado-largo",
    largo: largoCodificado(armarTexto(lineas, datosSanos, "corto")),
    aviso: MSJ_DEMASIADO_LARGO,
  };
}
