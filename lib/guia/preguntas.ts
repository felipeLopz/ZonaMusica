import type { CategoriaId } from "@/lib/types";
import { CATALOGO_CON_PRECIOS } from "@/lib/catalogo/filtros";
import { primerValor, type ParamsEntrada } from "@/lib/catalogo/url";

/**
 * Estructura de la guía: qué se pregunta, en qué orden, y qué respuestas
 * son válidas. Sin lógica de puntaje acá — eso vive en motor.ts.
 */

export type QueTocar = "guitarra" | "bajo" | "bateria" | "teclado" | "cantar" | "no-se";
export type Nivel = "principiante" | "algo" | "hace-rato" | "vivo-graba";
export type Uso = "casa" | "ensayar" | "vivo" | "grabar";
export type PresupuestoId = "hasta-300" | "300-700" | "700-1500" | "mas-1500";

export type PasoId = "que" | "nivel" | "uso" | "presupuesto";

/* ============ PASO 1: ¿QUÉ QUERÉS TOCAR? ============ */

export type OpcionQue = {
  id: QueTocar;
  etiqueta: string;
  /** null solo para "no-se": no mapea a ninguna categoría del catálogo. */
  categoria: CategoriaId | null;
};

export const OPCIONES_QUE: OpcionQue[] = [
  { id: "guitarra", etiqueta: "Guitarra", categoria: "guitarras" },
  { id: "bajo", etiqueta: "Bajo", categoria: "bajos" },
  { id: "bateria", etiqueta: "Batería", categoria: "baterias" },
  { id: "teclado", etiqueta: "Teclado", categoria: "teclados" },
  { id: "cantar", etiqueta: "Cantar o hacer sonido", categoria: "audio" },
  { id: "no-se", etiqueta: "No sé todavía", categoria: null },
];

export function categoriaDe(que: QueTocar): CategoriaId | null {
  return OPCIONES_QUE.find((o) => o.id === que)?.categoria ?? null;
}

/* ============ PASO 2: ¿CUÁNTA EXPERIENCIA TENÉS? ============ */

export type OpcionNivel = { id: Nivel; etiqueta: string };

export const OPCIONES_NIVEL: OpcionNivel[] = [
  { id: "principiante", etiqueta: "Nunca toqué" },
  { id: "algo", etiqueta: "Algo, en casa" },
  { id: "hace-rato", etiqueta: "Toco hace rato" },
  { id: "vivo-graba", etiqueta: "Toco en vivo o grabo" },
];

/* ============ PASO 3: ¿PARA QUÉ LO VAS A USAR? ============ */

export type OpcionUso = { id: Uso; etiqueta: string };

const TODOS_LOS_USOS: OpcionUso[] = [
  { id: "casa", etiqueta: "Aprender en casa" },
  { id: "ensayar", etiqueta: "Ensayar con otros" },
  { id: "vivo", etiqueta: "Tocar en vivo" },
  { id: "grabar", etiqueta: "Grabar" },
];

/**
 * Las opciones de "para qué lo vas a usar" cambian según el paso 1: nadie
 * arranca a cantar con clases caseras como primer paso, el micrófono entra
 * en escena para ensayar, tocar en vivo o grabar — por eso "cantar o hacer
 * sonido" no ofrece "Aprender en casa".
 */
export function opcionesUso(que: QueTocar): OpcionUso[] {
  if (que === "cantar") return TODOS_LOS_USOS.filter((u) => u.id !== "casa");
  return TODOS_LOS_USOS;
}

/* ============ PASO 4: ¿PRESUPUESTO? (solo si hay precios cargados) ============ */

export type OpcionPresupuesto = {
  id: PresupuestoId;
  etiqueta: string;
  min: number | null;
  max: number | null;
};

// Mismos cortes que los rangos rápidos del filtro de precio del catálogo
// (components/catalogo/PrecioFiltro.tsx), para que la idea de "qué es
// barato o caro acá" sea una sola en todo el sitio.
export const OPCIONES_PRESUPUESTO: OpcionPresupuesto[] = [
  { id: "hasta-300", etiqueta: "Hasta $300.000", min: null, max: 300000 },
  { id: "300-700", etiqueta: "$300.000 a $700.000", min: 300000, max: 700000 },
  { id: "700-1500", etiqueta: "$700.000 a $1.500.000", min: 700000, max: 1500000 },
  { id: "mas-1500", etiqueta: "Más de $1.500.000", min: 1500000, max: null },
];

/** Mismo cálculo que CATALOGO_CON_PRECIOS: derivado de los datos, nunca
    hardcodeado. El día que se carguen precios, el paso 4 aparece solo. */
export function hayPasoDePresupuesto(conPrecios: boolean = CATALOGO_CON_PRECIOS): boolean {
  return conPrecios;
}

/* ============ FLUJO DE PASOS ============ */

/**
 * Los pasos que se van a mostrar, en orden, dado lo que ya se sabe.
 *
 * "No sé todavía" salta nivel y uso: preguntar "¿para qué lo vas a usar?"
 * no tiene sentido sin saber qué es "lo". Mientras el paso 1 todavía no
 * tiene respuesta (que === null) se asume el flujo completo, para que la
 * barra de progreso no cambie de largo total antes de que la persona
 * responda — recién colapsa si de verdad elige "No sé todavía".
 */
export function pasosVisibles(
  que: QueTocar | null,
  conPrecios: boolean = CATALOGO_CON_PRECIOS,
): PasoId[] {
  const pasos: PasoId[] = ["que"];
  if (que !== "no-se") pasos.push("nivel", "uso");
  if (hayPasoDePresupuesto(conPrecios)) pasos.push("presupuesto");
  return pasos;
}

/** El título de cada pregunta, para el h1 de pantalla y el anuncio aria-live
    de cambio de paso. Un solo lugar para no decir dos cosas distintas. */
export const LEGEND_POR_PASO: Record<PasoId, string> = {
  que: "¿Qué querés tocar?",
  nivel: "¿Cuánta experiencia tenés?",
  uso: "¿Para qué lo vas a usar?",
  presupuesto: "¿Tenés un presupuesto en mente?",
};

export type RespuestasGuia = {
  que: QueTocar | null;
  nivel: Nivel | null;
  uso: Uso | null;
  presupuesto: PresupuestoId | null;
};

export const RESPUESTAS_VACIAS: RespuestasGuia = {
  que: null,
  nivel: null,
  uso: null,
  presupuesto: null,
};

/**
 * Qué paso corresponde mostrar dadas las respuestas actuales, o null si ya
 * están todas y toca mostrar el resultado.
 *
 * Es la misma función que resuelve tanto el paso normal ("respondiste que
 * pero no nivel: mostrá nivel") como la degradación de parámetros
 * inválidos: si `nivel` llegó por URL con un valor que no existe, quedó en
 * null al parsear, y esta función igual devuelve "nivel" — nunca rompe.
 */
export function pasoActual(
  r: RespuestasGuia,
  conPrecios: boolean = CATALOGO_CON_PRECIOS,
): PasoId | null {
  if (!r.que) return "que";

  for (const paso of pasosVisibles(r.que, conPrecios)) {
    if (paso === "que") continue;
    if (paso === "nivel" && !r.nivel) return "nivel";
    if (paso === "uso" && !r.uso) return "uso";
    if (paso === "presupuesto" && !r.presupuesto) return "presupuesto";
  }
  return null;
}

const QUE_IDS = new Set(OPCIONES_QUE.map((o) => o.id));
const NIVEL_IDS = new Set(OPCIONES_NIVEL.map((o) => o.id));
const PRESUPUESTO_IDS = new Set(OPCIONES_PRESUPUESTO.map((o) => o.id));

/**
 * searchParams crudos → respuestas siempre válidas. Es la única puerta de
 * entrada de datos externos, mismo criterio que parseFiltros/parseComparar:
 * un valor que no existe, que no aplica a lo ya respondido, o que llegó
 * fuera de orden, se descarta en silencio y esa pregunta vuelve a hacerse.
 */
export function parseRespuestasGuia(
  sp: ParamsEntrada,
  conPrecios: boolean = CATALOGO_CON_PRECIOS,
): RespuestasGuia {
  const queCrudo = primerValor(sp.que);
  const que: QueTocar | null =
    queCrudo && QUE_IDS.has(queCrudo as QueTocar) ? (queCrudo as QueTocar) : null;

  // "No sé todavía" no tiene nivel ni uso: si vinieran igual por URL (a
  // mano, o de un link viejo), se ignoran.
  const nivelCrudo = primerValor(sp.nivel);
  const nivel: Nivel | null =
    que && que !== "no-se" && nivelCrudo && NIVEL_IDS.has(nivelCrudo as Nivel)
      ? (nivelCrudo as Nivel)
      : null;

  // El uso también tiene que ser válido PARA la categoría elegida: un
  // ?que=cantar&uso=casa no cuela, "casa" no está entre las opciones de
  // "cantar" (ver opcionesUso).
  const usoCrudo = primerValor(sp.uso);
  const usosValidos = que ? new Set(opcionesUso(que).map((u) => u.id)) : null;
  const uso: Uso | null =
    que && que !== "no-se" && usoCrudo && usosValidos?.has(usoCrudo as Uso)
      ? (usoCrudo as Uso)
      : null;

  const presupuestoCrudo = primerValor(sp.presupuesto);
  const presupuesto: PresupuestoId | null =
    conPrecios && presupuestoCrudo && PRESUPUESTO_IDS.has(presupuestoCrudo as PresupuestoId)
      ? (presupuestoCrudo as PresupuestoId)
      : null;

  return { que, nivel, uso, presupuesto };
}
