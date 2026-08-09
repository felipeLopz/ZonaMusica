"use client";

import { useState } from "react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/Button";
import { DataLabel } from "@/components/ui/DataLabel";
import { IconWhatsApp } from "@/components/ui/Icons";
import { useConsulta } from "@/components/consulta/ConsultaProvider";
import { getCategoria } from "@/lib/data/categorias";
import { PRODUCTOS } from "@/lib/data/productos";
import { motivoRecomendacion, recomendar, type PuntuacionProducto } from "@/lib/guia/motor";
import { linkWhatsAppGuia, resumenElegido } from "@/lib/guia/mensaje";
import { categoriaDe, type RespuestasGuia } from "@/lib/guia/preguntas";

/**
 * La pantalla final de la guía. Dos modos, según el motor:
 *
 * - "no sé todavía" (o sin categoría): no hay de dónde partir, así que no
 *   hay nada que recomendar — se ofrece hablar directo con el local.
 * - con categoría: si el motor encontró algo más que la coincidencia de
 *   categoría (esRecomendacionSolida), se presenta como recomendación de
 *   verdad. Si no, se muestran los mismos productos pero con el marco
 *   honesto — "esto es lo que tenemos, mejor hablemos" — nunca se finge
 *   una recomendación sin fundamento.
 */
export function GuiaResultado({ respuestas }: { respuestas: RespuestasGuia }) {
  const { que, nivel, uso, presupuesto } = respuestas;
  const categoria = que ? categoriaDe(que) : null;

  // pasoActual() no deja llegar acá sin nivel y uso resueltos cuando hay
  // categoría, así que si los tres existen, el resultado es el normal.
  if (!que || que === "no-se" || !categoria || !nivel || !uso) {
    return <ResultadoSinInstrumento presupuesto={presupuesto} />;
  }

  const resultado = recomendar(categoria, nivel, uso, PRODUCTOS);
  const nombreCategoria = getCategoria(categoria)?.nombre ?? categoria;
  const linkWa = linkWhatsAppGuia(que, nivel, uso, presupuesto);

  if (resultado.recomendados.length === 0) {
    return (
      <div className="max-w-xl">
        <Encabezado que={que} nivel={nivel} uso={uso} />
        <p className="mt-5 text-muted">
          Hoy no tenemos cargado ningún modelo de {nombreCategoria.toLowerCase()} en la
          web, pero eso no quiere decir que no tengamos. Contanos por WhatsApp y te
          decimos qué hay en el local.
        </p>
        <Acciones linkWa={linkWa} soloWhatsApp />
      </div>
    );
  }

  return (
    <div>
      <Encabezado que={que} nivel={nivel} uso={uso} />

      <p className="mt-4 text-muted">
        {resultado.esRecomendacionSolida
          ? "Estas son nuestras recomendaciones."
          : `Con estas respuestas no encontramos algo que se ajuste del todo, pero esto es lo que tenemos hoy en ${nombreCategoria.toLowerCase()}:`}
      </p>

      {resultado.totalEnCategoria < 3 && (
        <p className="mt-2 text-[13px] text-muted">
          Hoy tenemos {resultado.totalEnCategoria}{" "}
          {resultado.totalEnCategoria === 1 ? "modelo" : "modelos"} de{" "}
          {nombreCategoria.toLowerCase()} cargados en la web.
        </p>
      )}

      {!resultado.esRecomendacionSolida && (
        <p className="mt-4 border-l-2 border-red bg-surface px-4 py-3 text-[14px] text-muted">
          Ninguno de estos matchea del todo con lo que nos contaste. Lo más seguro es
          que hables directo con nosotros por WhatsApp: te orientamos mejor que
          cualquier formulario.
        </p>
      )}

      <ul className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {resultado.recomendados.map((r) => (
          <li key={r.producto.id} className="flex flex-col gap-3">
            <ProductCard producto={r.producto} />
            <p className="text-[13px] text-muted">{motivoRecomendacion(r)}</p>
          </li>
        ))}
      </ul>

      <Acciones
        linkWa={linkWa}
        recomendados={resultado.recomendados}
        soloWhatsApp={false}
      />
    </div>
  );
}

function Encabezado({
  que,
  nivel,
  uso,
}: {
  que: NonNullable<RespuestasGuia["que"]>;
  nivel: NonNullable<RespuestasGuia["nivel"]>;
  uso: NonNullable<RespuestasGuia["uso"]>;
}) {
  return (
    <>
      <DataLabel className="block text-red">Guía de compra</DataLabel>
      <h1 className="type-h1 mt-3 text-ink">{resumenElegido(que, nivel, uso)}</h1>
    </>
  );
}

/** El caso "no sé todavía": sin instrumento no hay categoría de la que
    partir, así que no hay nada que puntuar — la salida honesta es
    WhatsApp, no una lista de productos al azar. */
function ResultadoSinInstrumento({
  presupuesto,
}: {
  presupuesto: RespuestasGuia["presupuesto"];
}) {
  const linkWa = linkWhatsAppGuia(null, null, null, presupuesto);

  return (
    <div className="max-w-xl">
      <DataLabel className="block text-red">Guía de compra</DataLabel>
      <h1 className="type-h1 mt-3 text-ink">Contanos y te ayudamos a elegir</h1>
      <p className="mt-5 text-muted">
        Sin saber qué instrumento te interesa no podemos armarte una recomendación de
        verdad — mejor te orientamos directo por WhatsApp, contándonos un poco qué
        tenés ganas de hacer.
      </p>
      <Acciones linkWa={linkWa} soloWhatsApp />
    </div>
  );
}

function Acciones({
  linkWa,
  recomendados,
  soloWhatsApp,
}: {
  linkWa: string;
  recomendados?: PuntuacionProducto[];
  soloWhatsApp: boolean;
}) {
  const { agregar } = useConsulta();
  const [agregados, setAgregados] = useState(false);

  function agregarTodosALaConsulta() {
    if (!recomendados) return;
    for (const r of recomendados) agregar(r.producto);
    setAgregados(true);
  }

  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <Button href={linkWa} external icon={<IconWhatsApp className="h-4 w-4" />}>
        Consultar por WhatsApp
      </Button>

      {!soloWhatsApp && recomendados && recomendados.length > 0 && (
        <Button variant="secundaria" onClick={agregarTodosALaConsulta}>
          {agregados
            ? "Agregados a tu consulta"
            : `Agregar ${recomendados.length === 1 ? "a mi consulta" : `los ${recomendados.length} a mi consulta`}`}
        </Button>
      )}

      <Button variant="terciaria" href="/guia">
        Volver a empezar
      </Button>
    </div>
  );
}
