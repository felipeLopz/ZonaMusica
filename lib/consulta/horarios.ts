import { HORARIOS, type DiaHorario, type FranjaHoraria } from "@/lib/config";

/**
 * Franjas para el chip "horario preferido" de la consulta.
 *
 * Se derivan de HORARIOS (lib/config.ts), que es la fuente única del horario
 * del comercio. No están hardcodeadas: si el comercio cambia de horario, los
 * chips cambian solos, igual que ya pasa con el footer y el Schema.org.
 */

export type FranjaConsulta = {
  /** Estable y legible: "10-13". Sirve de key de React y de valor de radio. */
  id: string;
  /** Lo que se ve y lo que va al mensaje: "Mañana (10 a 13)" */
  etiqueta: string;
};

export const FRANJA_CUALQUIERA: FranjaConsulta = {
  id: "cualquiera",
  etiqueta: "Cualquier horario",
};

/** Duración máxima de un bloque. Con más de 3 horas el chip deja de ser
    una referencia útil ("vengo a la tarde" no es un rango de 6 horas). */
const HORAS_POR_BLOQUE = 3;

function aMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + (m || 0);
}

/** 630 → "10:30", 600 → "10". Sin ceros a la izquierda y sin ":00" colgando. */
function aTexto(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? String(h) : `${h}:${String(m).padStart(2, "0")}`;
}

/** El nombre del momento del día según a qué hora arranca el bloque. */
function nombreDelBloque(minutosInicio: number): string {
  if (minutosInicio < 13 * 60) return "Mañana";
  if (minutosInicio < 16 * 60) return "Tarde";
  return "Última hora";
}

/** Franjas distintas del horario semanal, sin repetir. Con el horario real
    (lunes a sábado 10 a 19) las seis son iguales y queda una sola. */
function franjasDistintas(horarios: DiaHorario[]): FranjaHoraria[] {
  const vistas = new Set<string>();
  const franjas: FranjaHoraria[] = [];

  for (const dia of horarios) {
    for (const franja of dia.franjas) {
      const clave = `${franja.abre}-${franja.cierra}`;
      if (vistas.has(clave)) continue;
      vistas.add(clave);
      franjas.push(franja);
    }
  }

  return franjas;
}

/**
 * Parte cada franja en bloques lo más parejos posible de hasta 3 horas.
 *
 * Con 10 a 19 (9 horas) salen tres bloques exactos de 3: 10-13, 13-16 y
 * 16-19. Con una franja de 4 horas salen dos de 2, no una de 3 y una de 1:
 * dividir en partes iguales evita colas raras de una hora suelta.
 */
export function franjasDeConsulta(
  horarios: DiaHorario[] = HORARIOS,
): FranjaConsulta[] {
  const bloques: FranjaConsulta[] = [];
  const vistos = new Set<string>();

  for (const franja of franjasDistintas(horarios)) {
    const inicio = aMinutos(franja.abre);
    const fin = aMinutos(franja.cierra);
    const duracion = fin - inicio;
    if (duracion <= 0) continue;

    const cantidad = Math.max(1, Math.ceil(duracion / (HORAS_POR_BLOQUE * 60)));
    const paso = duracion / cantidad;

    for (let i = 0; i < cantidad; i++) {
      const desde = Math.round(inicio + paso * i);
      const hasta = Math.round(inicio + paso * (i + 1));
      const id = `${aTexto(desde)}-${aTexto(hasta)}`;
      if (vistos.has(id)) continue;
      vistos.add(id);

      bloques.push({
        id,
        etiqueta: `${nombreDelBloque(desde)} (${aTexto(desde)} a ${aTexto(hasta)})`,
      });
    }
  }

  // "Cualquier horario" va último: es la salida para quien no quiere elegir,
  // no la opción por defecto.
  return [...bloques, FRANJA_CUALQUIERA];
}

/** La etiqueta que corresponde a un id, o null si el id no existe (por
    ejemplo si el comercio cambió el horario entre visita y visita). */
export function etiquetaDeFranja(
  id: string,
  horarios: DiaHorario[] = HORARIOS,
): string | null {
  return franjasDeConsulta(horarios).find((f) => f.id === id)?.etiqueta ?? null;
}
