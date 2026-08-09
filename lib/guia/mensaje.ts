import { waLink } from "@/lib/config";
import { OPCIONES_PRESUPUESTO, type Nivel, type PresupuestoId, type QueTocar, type Uso } from "@/lib/guia/preguntas";

/**
 * Textos derivados de las respuestas de la guía: el resumen que se muestra
 * en pantalla y el mensaje de WhatsApp. Mismo criterio de voz que
 * lib/mensajes.ts: lo escribe el cliente, tutea, arranca con
 * "Hola Zona Música!".
 */

// "la guitarra" para el texto en pantalla (con artículo, se lee como
// prosa); ver INSTRUMENTO_MENSAJE más abajo para la versión sin artículo
// que usa el mensaje de WhatsApp, calcada del ejemplo del brief.
const INSTRUMENTO_PANTALLA: Record<Exclude<QueTocar, "no-se">, string> = {
  guitarra: "con la guitarra",
  bajo: "con el bajo",
  bateria: "con la batería",
  teclado: "con el teclado",
  cantar: "a cantar o grabar sonido",
};

const USO_PANTALLA: Record<Uso, string> = {
  casa: "en casa",
  ensayar: "para ensayar con otros",
  vivo: "para tocar en vivo",
  grabar: "para grabar",
};

const PREFIJO_NIVEL_PANTALLA: Record<Nivel, string> = {
  principiante: "Para arrancar",
  algo: "Para seguir practicando",
  "hace-rato": "Para dar un salto de calidad",
  "vivo-graba": "Para completar tu equipo",
};

/** "Para arrancar con la guitarra en casa" — el texto que resume lo
    elegido, en el idioma de la persona (no en el de tags y categorías). */
export function resumenElegido(que: QueTocar, nivel: Nivel, uso: Uso): string {
  if (que === "no-se") return "";
  const partes = [PREFIJO_NIVEL_PANTALLA[nivel], INSTRUMENTO_PANTALLA[que], USO_PANTALLA[uso]];
  return partes.join(" ").replace(/\s+/g, " ").trim();
}

const VERBO_NIVEL_MENSAJE: Record<Nivel, string> = {
  principiante: "empezar",
  algo: "seguir practicando",
  "hace-rato": "dar un salto",
  "vivo-graba": "completar mi equipo",
};

// Sin artículo ("guitarra", no "la guitarra"): así lo escribe alguien
// mandando un mensaje rápido, calcado del ejemplo real del brief
// ("quiero empezar con guitarra para tocar en casa").
const INSTRUMENTO_MENSAJE: Record<Exclude<QueTocar, "no-se">, string> = {
  guitarra: "con guitarra",
  bajo: "con bajo",
  bateria: "con batería",
  teclado: "con teclado",
  cantar: "a cantar o grabar sonido",
};

const USO_MENSAJE: Record<Uso, string> = {
  casa: "tocar en casa",
  ensayar: "ensayar con otros",
  vivo: "tocar en vivo",
  grabar: "grabar",
};

function etiquetaPresupuesto(id: PresupuestoId | null): string | null {
  return OPCIONES_PRESUPUESTO.find((o) => o.id === id)?.etiqueta ?? null;
}

/**
 * El mensaje de WhatsApp de cierre de la guía. Incluye las respuestas
 * dadas: instrumento, uso y presupuesto si lo hay. Es la MISMA función para
 * el caso de recomendación sólida y el caso "no encontramos algo que se
 * ajuste del todo" — lo que cambia entre esos dos es el texto de alrededor
 * en la pantalla, no el mensaje que se manda.
 */
export function mensajeGuia(
  que: QueTocar | null,
  nivel: Nivel | null,
  uso: Uso | null,
  presupuesto: PresupuestoId | null = null,
): string {
  const presupuestoTexto = etiquetaPresupuesto(presupuesto);
  const conPresupuesto = presupuestoTexto ? ` Tengo pensado gastar ${presupuestoTexto}.` : "";

  if (!que || que === "no-se") {
    return `Hola Zona Música! Hice la guía de la web pero todavía no sé qué instrumento elegir.${conPresupuesto} ¿Me ayudan a decidir?`;
  }

  // nivel/uso siempre están resueltos acá: pasoActual() no deja llegar al
  // resultado sin que ambos tengan respuesta cuando que !== "no-se".
  const verbo = nivel ? VERBO_NIVEL_MENSAJE[nivel] : "elegir";
  const instrumento = INSTRUMENTO_MENSAJE[que];
  const usoTexto = uso ? ` para ${USO_MENSAJE[uso]}` : "";

  return `Hola Zona Música! Hice la guía de la web: quiero ${verbo} ${instrumento}${usoTexto}.${conPresupuesto} ¿Me ayudan a elegir?`;
}

export function linkWhatsAppGuia(
  que: QueTocar | null,
  nivel: Nivel | null,
  uso: Uso | null,
  presupuesto: PresupuestoId | null = null,
): string {
  return waLink(mensajeGuia(que, nivel, uso, presupuesto));
}
