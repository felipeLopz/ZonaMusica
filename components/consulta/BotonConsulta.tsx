"use client";

import { useRef } from "react";
import { IconConsulta } from "@/components/ui/Icons";
import { useConsulta } from "@/components/consulta/ConsultaProvider";
import { ATTR_DESTINO } from "@/lib/ui/vueloConsulta";

/**
 * El acceso a la consulta vive acá, en el header, y no en una barra
 * flotante: abajo ya están el FAB de WhatsApp, la barra del comparador, la
 * barra de precio de la ficha y el botón de filtros. Una quinta cosa fija
 * rompe el mobile.
 *
 * El ícono es un carrito porque es lo que la gente reconoce; el texto
 * accesible dice "consulta", que es lo que realmente hace.
 */
export function BotonConsulta() {
  const { cantidad, abrir, hidratado } = useConsulta();
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <>
      {/* Región viva siempre montada: si apareciera junto con el contador,
          muchos lectores de pantalla no anunciarían el primer cambio. */}
      <p aria-live="polite" className="sr-only">
        {hidratado && cantidad > 0
          ? `Tu consulta tiene ${cantidad} producto${cantidad === 1 ? "" : "s"}`
          : ""}
      </p>

      <button
        ref={ref}
        type="button"
        // Destino del vuelo del clon al agregar a la consulta. El atributo
        // lo busca lib/ui/vueloConsulta.ts; si el botón no está a la vista
        // (menú mobile cerrado, header fuera de pantalla) no se vuela nada.
        {...{ [ATTR_DESTINO]: "" }}
        onClick={() => abrir(ref.current)}
        aria-label={
          cantidad > 0
            ? `Abrir mi consulta, ${cantidad} producto${cantidad === 1 ? "" : "s"}`
            : "Abrir mi consulta, vacía"
        }
        // Ocupa el alto de su celda del header y nunca baja de 44px de lado:
        // es el área táctil mínima, y de paso el objetivo coincide con la
        // celda en vez de ser un cuadradito flotando adentro.
        className="celda-accion relative flex h-full min-h-[44px] w-11 items-center justify-center text-ink"
      >
        <IconConsulta className="h-6 w-6" />
        {hidratado && cantidad > 0 && (
          <span
            aria-hidden="true"
            data-contador-consulta
            className="type-data absolute -right-1 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-solid px-1 text-red-ink"
          >
            {cantidad}
          </span>
        )}
      </button>
    </>
  );
}
