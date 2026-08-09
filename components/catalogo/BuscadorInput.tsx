"use client";

import { useEffect, useRef } from "react";
import { useFiltrosUrl } from "@/lib/catalogo/useFiltrosUrl";
import { useBuscador } from "@/lib/catalogo/useBuscador";
import { SugerenciasLista } from "@/components/catalogo/SugerenciasLista";
import { IconBuscar } from "@/components/ui/Icons";

const DEBOUNCE_URL_MS = 300;

/**
 * Marca el input del buscador de la página de catálogo.
 *
 * La celda "Buscar" del header lo busca por acá: estando en /catalogo no
 * despliega su propia fila —serían dos buscadores visibles a la vez— sino
 * que le manda el foco a este. Ver components/layout/BuscadorHeader.tsx.
 */
export const ATTR_BUSCADOR_CATALOGO = "data-buscador-catalogo";

/**
 * Buscador de la página de catálogo, con sugerencias en vivo: escribís
 * "taka" y aparecen las Takamine con miniatura, antes de tocar Enter.
 *
 * La lógica vive en useBuscador, compartida con la celda del header. Lo
 * propio de acá es el debounce de 300ms que va escribiendo `q` en la URL
 * mientras se tipea, que es lo que hace que el grid de abajo se refiltre
 * progresivamente. Ese comportamiento solo tiene sentido en esta página:
 * en el header no hay grid que refiltrar.
 */
export function BuscadorInput({ valorInicial }: { valorInicial: string }) {
  const { actualizar } = useFiltrosUrl("replace");

  const montadoUrl = useRef(false);
  const debounceUrlRef = useRef<number | null>(null);

  function cancelarDebounceUrl() {
    if (debounceUrlRef.current !== null) {
      window.clearTimeout(debounceUrlRef.current);
      debounceUrlRef.current = null;
    }
  }

  const buscador = useBuscador({
    valorInicial,
    // Enter adelanta lo que el debounce iba a hacer igual, sin esperarlo.
    alEnviar: (valor) => {
      cancelarDebounceUrl();
      actualizar({ q: valor || null });
    },
  });

  const { valor } = buscador;

  // Debounce de 300ms: sigue escribiendo `q` en la URL mientras se tipea.
  useEffect(() => {
    if (!montadoUrl.current) {
      montadoUrl.current = true;
      return;
    }
    cancelarDebounceUrl();
    debounceUrlRef.current = window.setTimeout(() => {
      actualizar({ q: valor || null });
      debounceUrlRef.current = null;
    }, DEBOUNCE_URL_MS);
    return cancelarDebounceUrl;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  useEffect(() => cancelarDebounceUrl, []);

  return (
    <div ref={buscador.wrapperRef} className="relative w-full">
      <label htmlFor={buscador.idInput} className="sr-only">
        Buscar productos
      </label>

      <div className="relative">
        <IconBuscar
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
        <input
          {...buscador.propsInput}
          {...{ [ATTR_BUSCADOR_CATALOGO]: "" }}
          placeholder="Buscar por nombre, marca o tag…"
          // --muted y no --line: el borde es lo único que delimita el
          // control, así que le corresponde el 3:1 de WCAG 1.4.11.
          className="h-12 w-full border border-muted bg-surface py-2 pl-11 pr-4 text-[14px] text-ink placeholder:text-muted"
        />
      </div>

      {buscador.mostrarPopup && (
        <SugerenciasLista
          resultado={buscador.resultado}
          activeIndex={buscador.activeIndex}
          idListbox={buscador.idListbox}
          idOpcion={buscador.idOpcion}
          onHover={buscador.setActiveIndex}
          onElegir={buscador.elegir}
          texto={buscador.valor}
          className="absolute inset-x-0 top-full z-[65] mt-2 max-h-[70vh] overflow-y-auto border border-line-strong bg-bg shadow-lg sm:max-h-[26rem]"
        />
      )}

      {/* Región viva siempre montada: si apareciera junto con el primer
          resultado, muchos lectores de pantalla no anunciarían el cambio. */}
      <p aria-live="polite" className="sr-only">
        {buscador.anuncio}
      </p>
    </div>
  );
}
