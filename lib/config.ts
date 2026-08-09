/**
 * ⚠️ Modo demo. Con `true`, el sitio muestra la franja fija de arriba que
 * aclara que es una demostración no oficial de Zona Música.
 *
 * Es lo primero que hay que poner en `false` el día que el comercio apruebe
 * publicar, junto con el número real de WhatsApp y las tres capas de noindex
 * (ver DEPLOY.md, sección "Cuando el comercio apruebe publicar").
 *
 * Al ponerlo en false la franja desaparece sola y el header vuelve a quedar
 * pegado al borde superior: el offset del sticky se deriva de esta constante,
 * no está escrito a mano.
 */
export const ES_DEMO = true;

export const NOMBRE = "Zona Música";
export const DIRECCION = "9 de Julio 899";
export const CIUDAD = "Ciudad de Mendoza";

/**
 * ⚠️⚠️ NÚMERO DE PRUEBA. NO PONER ACÁ EL DEL COMERCIO ⚠️⚠️
 *
 * El número real de Zona Música NO puede estar acá mientras esto sea una demo
 * no autorizada: alimenta `waLink()`, o sea TODOS los botones de WhatsApp
 * del sitio (FAB, fichas, guía, comparador, consulta) y el `telephone` del
 * Schema.org. Con el número real, cualquier desconocido que abra la demo le
 * escribe al comercio.
 *
 * Ya pasó una vez: la migración a datos reales lo dejó puesto y una auditoría
 * posterior lo dio por bueno leyendo un pendiente viejo de NOTAS.md que decía
 * "reemplazar el número de prueba" —escrito ANTES de esa migración—, en vez
 * de la lista de datos confirmados, que lo tenía como dato real del comercio.
 *
 * El número real se pone recién el día que el comercio apruebe publicar,
 * junto con los otros pendientes: sacar el aviso de demo (ES_DEMO), el
 * noindex (lib/seo.ts + app/robots.ts) y el dominio real en SITE_URL.
 */
export const WHATSAPP_NUMERO = "5492613900039";

export const INSTAGRAM_USUARIO = "zminstrumentos";
export const INSTAGRAM = `https://instagram.com/${INSTAGRAM_USUARIO}`;

/** Cuotas sin interés con tarjetas bancarizadas. Es el gancho comercial
    principal del comercio: aparece en la marquesina, el hero y la sección
    de financiación de la home. */
export const CUOTAS = 6;

export function waLink(mensaje: string): string {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * ⚠️ DATO NO CONFIRMADO POR EL COMERCIO.
 *
 * No sabemos si Zona Música hace envíos. Queda en `false` hasta
 * preguntárselo: con false, la lista de consulta no ofrece la opción de
 * envío ni pide dirección, y asume retiro en el local.
 *
 * Si el comercio confirma que hace envíos, alcanza con poner `true` acá:
 * aparecen los dos botones de entrega y el campo de dirección, y el mensaje
 * de WhatsApp pasa a decir "Envío a: …" en vez de "Retiro en el local".
 * Está en la lista de datos pendientes de NOTAS.md.
 */
export const HACE_ENVIOS = false;

/**
 * Marcas de las que Zona Música es revendedor OFICIAL — confirmado por el
 * comercio. Es un dato de confianza fuerte en este rubro: bastante producto
 * circula sin garantía local, y ser oficial es justo lo que diferencia al
 * local de un revendedor cualquiera.
 *
 * Todo lo que depende de esto (la etiqueta "Oficial" en la home y en
 * /marcas, el dato de garantía en la ficha, la franja de confianza del hero
 * y la marquesina) se deriva de este array a través de esMarcaOficial() y
 * textoRevendedorOficial() — nada hardcodeado en los componentes. Agregar
 * una marca acá alcanza para propagarlo a todos lados.
 *
 * ⚠️ Falta confirmar si el comercio también es oficial de otras marcas del
 * catálogo: Takamine y Pearl tienen programas de dealer (ver
 * fotos-referencia.md, sección "Para preguntar en la reunión"). No sumarlas
 * acá hasta confirmarlo.
 */
export const MARCAS_OFICIALES: string[] = ["Yamaha"];

export function esMarcaOficial(
  marca: string,
  oficiales: string[] = MARCAS_OFICIALES,
): boolean {
  return oficiales.includes(marca);
}

/** "Revendedor oficial Yamaha" / "Revendedor oficial Yamaha y Takamine" —
    para la franja de confianza del hero y la marquesina, que hablan del
    comercio en general y no de un producto puntual. El texto crece solo si
    se suman marcas a MARCAS_OFICIALES, sin tocar los componentes. */
export function textoRevendedorOficial(
  oficiales: string[] = MARCAS_OFICIALES,
): string {
  if (oficiales.length === 0) return "";
  if (oficiales.length === 1) return `Revendedor oficial ${oficiales[0]}`;
  const todasMenosUltima = oficiales.slice(0, -1).join(", ");
  return `Revendedor oficial ${todasMenosUltima} y ${oficiales[oficiales.length - 1]}`;
}

// Los textos de los mensajes viven en lib/mensajes.ts (fuente única de voz).

/* ============ HORARIOS ============
   Única fuente de verdad. horariosLegibles() y horariosSchema() derivan de
   HORARIOS, así que un cambio acá alimenta tanto el texto en pantalla
   (footer, sección Ubicación) como el openingHoursSpecification del
   Schema.org en app/layout.tsx. No hay que tocar nada más. */

export type DiaCodigo = "MO" | "TU" | "WE" | "TH" | "FR" | "SA" | "SU";

export type FranjaHoraria = {
  /** "HH:MM" en 24 horas, ej. "09:30" */
  abre: string;
  cierra: string;
};

export type DiaHorario = {
  dia: DiaCodigo;
  /** Vacío = cerrado. Dos franjas = corte de siesta. */
  franjas: FranjaHoraria[];
};

const DIA_ES: Record<DiaCodigo, string> = {
  MO: "Lunes",
  TU: "Martes",
  WE: "Miércoles",
  TH: "Jueves",
  FR: "Viernes",
  SA: "Sábado",
  SU: "Domingo",
};

const DIA_SCHEMA: Record<DiaCodigo, string> = {
  MO: "Monday",
  TU: "Tuesday",
  WE: "Wednesday",
  TH: "Thursday",
  FR: "Friday",
  SA: "Saturday",
  SU: "Sunday",
};

// Horario real del comercio: lunes a sábado de 10 a 19 en una sola franja
// continua, domingo cerrado. Es la única fuente: horariosLegibles() y
// horariosSchema() derivan de acá, así que editar este array alcanza para
// actualizar todo el sitio (footer, Ubicación y el JSON-LD del Schema.org).
export const HORARIOS: DiaHorario[] = [
  { dia: "MO", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "TU", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "WE", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "TH", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "FR", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "SA", franjas: [{ abre: "10:00", cierra: "19:00" }] },
  { dia: "SU", franjas: [] },
];

type GrupoDias = { dias: DiaCodigo[]; franjas: FranjaHoraria[] };

function mismasFranjas(a: FranjaHoraria[], b: FranjaHoraria[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((f, i) => f.abre === b[i].abre && f.cierra === b[i].cierra);
}

/** Agrupa días consecutivos (en el orden de HORARIOS) que comparten
    exactamente las mismas franjas, para no repetir la misma línea 7 veces. */
function agruparDiasConsecutivos(): GrupoDias[] {
  const grupos: GrupoDias[] = [];
  for (const { dia, franjas } of HORARIOS) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && mismasFranjas(ultimo.franjas, franjas)) {
      ultimo.dias.push(dia);
    } else {
      grupos.push({ dias: [dia], franjas });
    }
  }
  return grupos;
}

/** "09:30" → "9:30", para que la versión legible no muestre ceros a la
    izquierda. El dato subyacente se mantiene en "HH:MM" para el Schema.org. */
function sinCeroInicial(hora: string): string {
  return hora.startsWith("0") ? hora.slice(1) : hora;
}

export type HorarioLegible = { dias: string; horas: string };

/** Para mostrar en pantalla: footer y sección Ubicación. */
export function horariosLegibles(): HorarioLegible[] {
  return agruparDiasConsecutivos().map(({ dias, franjas }) => {
    const etiquetaDias =
      dias.length === 1
        ? DIA_ES[dias[0]]
        : `${DIA_ES[dias[0]]} a ${DIA_ES[dias[dias.length - 1]].toLowerCase()}`;

    const etiquetaHoras =
      franjas.length === 0
        ? "Cerrado"
        : franjas
            .map((f) => `${sinCeroInicial(f.abre)} a ${sinCeroInicial(f.cierra)}`)
            .join(" y ");

    return { dias: etiquetaDias, horas: etiquetaHoras };
  });
}

export type OpeningHoursSpecification = {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string | string[];
  opens: string;
  closes: string;
};

/** Para el Schema.org MusicStore. Los días cerrados (franjas vacías) no
    emiten entrada: ausencia = cerrado, es la convención de schema.org. */
export function horariosSchema(): OpeningHoursSpecification[] {
  const specs: OpeningHoursSpecification[] = [];

  for (const { dias, franjas } of agruparDiasConsecutivos()) {
    if (franjas.length === 0) continue;

    const dayOfWeek: string | string[] =
      dias.length === 1
        ? DIA_SCHEMA[dias[0]]
        : dias.map((d) => DIA_SCHEMA[d]);

    for (const franja of franjas) {
      specs.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek,
        opens: franja.abre,
        closes: franja.cierra,
      });
    }
  }

  return specs;
}
