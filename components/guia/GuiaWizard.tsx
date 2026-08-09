"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { DataLabel } from "@/components/ui/DataLabel";
import { useFiltrosUrl } from "@/lib/catalogo/useFiltrosUrl";
import { CATALOGO_CON_PRECIOS } from "@/lib/catalogo/filtros";
import {
  LEGEND_POR_PASO,
  OPCIONES_NIVEL,
  OPCIONES_PRESUPUESTO,
  OPCIONES_QUE,
  opcionesUso,
  parseRespuestasGuia,
  pasoActual,
  pasosVisibles,
  type PasoId,
  type RespuestasGuia,
} from "@/lib/guia/preguntas";
import { GuiaResultado } from "@/components/guia/GuiaResultado";

/**
 * Orquestador de la guía. Todo el estado vive en la URL (mismo criterio que
 * el catálogo y el comparador): se escribe con router.push a través de
 * construirHref (vía useFiltrosUrl).
 *
 * Usar push y no replace en cada respuesta es lo que hace que el botón
 * atrás del navegador vuelva un paso, no saque de la guía: cada respuesta
 * es una entrada nueva del historial.
 *
 * `respuestasIniciales` la resuelve el Server Component (page.tsx) a partir
 * de searchParams, mismo criterio que valorInicial en BuscadorInput. No es
 * solo prolijidad: sin este prop, el primer render dependía enteramente de
 * useSearchParams() del lado del cliente adentro de un componente envuelto
 * en <Suspense>, y esa combinación duplicaba el contenido del resultado al
 * entrar directo por un enlace con las respuestas ya en la URL — justo el
 * caso de uso real de la guía (el vendedor manda el link ya armado por
 * WhatsApp). Con el valor inicial resuelto en el servidor, Suspense deja
 * de hacer falta y el bug desaparece.
 */
export function GuiaWizard({
  respuestasIniciales,
}: {
  respuestasIniciales: RespuestasGuia;
}) {
  const router = useRouter();
  const { searchParams, actualizar } = useFiltrosUrl("push");
  const conPrecios = CATALOGO_CON_PRECIOS;
  const reduce = useReducedMotion();

  const [respuestas, setRespuestas] = useState(respuestasIniciales);
  const montado = useRef(false);

  // Sincroniza si la URL cambia desde afuera de actualizar(): atrás/adelante
  // del navegador. Cada respuesta empuja una entrada de historial nueva, así
  // que "atrás" cambia searchParams sin pasar por ningún handler propio.
  //
  // El guard de "montado" (mismo patrón que BuscadorInput) no es solo para
  // evitar un cálculo de más: sin él, este efecto vuelve a llamar
  // setRespuestas() en el primer render con un objeto nuevo pero
  // equivalente al que ya vino por prop, y esa actualización de estado
  // durante/justo después de la hidratación duplicaba todo el contenido del
  // resultado (comprobado). Con el guard, el primer render se queda
  // tranquilo con `respuestasIniciales` y el efecto solo actúa ante un
  // cambio DE VERDAD de la URL.
  useEffect(() => {
    if (!montado.current) {
      montado.current = true;
      return;
    }
    setRespuestas(
      parseRespuestasGuia(Object.fromEntries(searchParams.entries()), conPrecios),
    );
  }, [searchParams, conPrecios]);

  const paso = pasoActual(respuestas, conPrecios);
  const pasos = pasosVisibles(respuestas.que, conPrecios);
  const indicePaso = paso ? pasos.indexOf(paso) + 1 : pasos.length;
  const totalPasos = pasos.length;

  const anuncio =
    paso === null
      ? "Resultado listo"
      : `Paso ${indicePaso} de ${totalPasos}: ${LEGEND_POR_PASO[paso]}`;

  return (
    <div>
      <BarraProgreso actual={indicePaso} total={totalPasos} completo={paso === null} />

      {/* Región viva siempre montada: si apareciera junto con el primer
          cambio de paso, muchos lectores de pantalla no anunciarían ese
          primer cambio (mismo criterio que el resto del sitio). */}
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      {/*
        Sin AnimatePresence/exit a propósito: con mode="wait" el paso nuevo
        recién monta cuando termina la animación de SALIDA del anterior, y
        esa animación depende de rAF — en una pestaña en segundo plano
        (throttled) puede no completarse nunca y el wizard queda trabado
        mostrando el paso viejo. React ya remonta al toque con el cambio de
        key; solo se anima la ENTRADA, mismo patrón que GrillaProductos.
      */}
      <motion.div
        key={paso ?? "resultado"}
        initial={{ opacity: 0, y: reduce ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
          {paso === "que" && (
            <PasoOpciones
              legend={LEGEND_POR_PASO.que}
              nombreGrupo="que"
              opciones={OPCIONES_QUE.map((o) => ({ id: o.id, etiqueta: o.etiqueta }))}
              valor={respuestas.que}
              onElegir={(id) =>
                actualizar({ que: id, nivel: null, uso: null, presupuesto: null })
              }
            />
          )}

          {paso === "nivel" && (
            <PasoOpciones
              legend={LEGEND_POR_PASO.nivel}
              nombreGrupo="nivel"
              opciones={OPCIONES_NIVEL}
              valor={respuestas.nivel}
              onElegir={(id) => actualizar({ nivel: id, uso: null, presupuesto: null })}
              onVolver={() => router.back()}
            />
          )}

          {paso === "uso" && respuestas.que && (
            <PasoOpciones
              legend={LEGEND_POR_PASO.uso}
              nombreGrupo="uso"
              opciones={opcionesUso(respuestas.que)}
              valor={respuestas.uso}
              onElegir={(id) => actualizar({ uso: id, presupuesto: null })}
              onVolver={() => router.back()}
            />
          )}

          {paso === "presupuesto" && (
            <PasoOpciones
              legend={LEGEND_POR_PASO.presupuesto}
              nombreGrupo="presupuesto"
              opciones={OPCIONES_PRESUPUESTO}
              valor={respuestas.presupuesto}
              onElegir={(id) => actualizar({ presupuesto: id })}
              onVolver={() => router.back()}
            />
          )}

          {paso === null && <GuiaResultado respuestas={respuestas} />}
      </motion.div>
    </div>
  );
}

function BarraProgreso({
  actual,
  total,
  completo,
}: {
  actual: number;
  total: number;
  completo: boolean;
}) {
  const porcentaje = completo ? 100 : Math.round(((actual - 1) / total) * 100);

  return (
    <div
      role="progressbar"
      aria-valuenow={completo ? total : actual}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuetext={completo ? "Listo" : `Paso ${actual} de ${total}`}
      className="h-1 w-full bg-line"
    >
      <div
        className="h-full bg-red transition-[width] duration-300 ease-out motion-reduce:transition-none"
        style={{ width: `${porcentaje}%` }}
      />
    </div>
  );
}

/**
 * Un paso de pregunta: fieldset + legend + radios reales. La navegación con
 * flechas entre opciones la da el navegador solo, por ser un radiogroup
 * nativo — no hay JS de teclado propio acá.
 */
function PasoOpciones<T extends string>({
  legend,
  nombreGrupo,
  opciones,
  valor,
  onElegir,
  onVolver,
}: {
  legend: string;
  nombreGrupo: string;
  opciones: { id: T; etiqueta: string }[];
  valor: T | null;
  onElegir: (id: T) => void;
  onVolver?: () => void;
}) {
  return (
    <div className="max-w-2xl">
      {onVolver && (
        <Button variant="terciaria" size="sm" onClick={onVolver} className="mb-6">
          ← Volver
        </Button>
      )}

      <fieldset>
        {/* <legend> acepta un único elemento de encabezado como contenido
            (spec HTML): así la pregunta es a la vez el <h1> real de la
            "pantalla" (navegable por encabezados con lector de pantalla) y
            el nombre accesible del grupo de radios. */}
        <legend>
          <h1 className="type-h1 text-ink">{legend}</h1>
        </legend>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {opciones.map((o) => {
            const activo = valor === o.id;
            return (
              <label
                key={o.id}
                className={`flex min-h-14 cursor-pointer items-center gap-3 border px-5 py-4 transition-colors duration-150 ${
                  activo
                    ? "border-ink bg-ink text-bg"
                    : "border-muted text-ink hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name={nombreGrupo}
                  value={o.id}
                  checked={activo}
                  onChange={() => onElegir(o.id)}
                  className="h-4 w-4 shrink-0 accent-red"
                />
                <span className="font-sans text-[15px]">{o.etiqueta}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
