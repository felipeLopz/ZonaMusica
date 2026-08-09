"use client";

import { useEffect, type RefObject } from "react";

const SELECTOR_FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Comportamiento compartido de los diálogos modales del sitio: bloquea el
 * scroll del body, manda el foco adentro del panel, cicla el Tab entre sus
 * elementos y cierra con Escape.
 *
 * Lo usan la hoja de filtros del catálogo y la confirmación de cambio de
 * categoría del comparador: dos diálogos con el mismo contrato de teclado.
 */
export function useFocoAtrapado(
  panelRef: RefObject<HTMLElement | null>,
  activo: boolean,
  alCerrar: () => void,
): void {
  useEffect(() => {
    if (!activo) return;

    /*
      Al ocultar el scroll del body desaparece la barra de scroll, el
      contenido gana esos ~15px de ancho y la página salta hacia la derecha
      justo cuando aparece el diálogo. Reservar ese ancho como padding lo
      deja quieto.

      innerWidth menos clientWidth da el ancho real de la barra en este
      navegador; en los que la superponen (mobile, macOS con trackpad) da 0
      y no se toca nada.
    */
    const compensacion = window.innerWidth - document.documentElement.clientWidth;
    const paddingPrevio = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";
    if (compensacion > 0) {
      document.body.style.paddingRight = `${compensacion}px`;
    }

    return () => {
      document.body.style.overflow = "";
      document.body.style.paddingRight = paddingPrevio;
    };
  }, [activo]);

  useEffect(() => {
    if (!activo) return;

    /*
      preventScroll: sin él, el navegador scrollea el documento para dejar
      visible lo que recibe el foco. Los paneles de este sitio son fixed y
      ya están a la vista, así que ese scroll no solo no hace falta: mueve
      la página de fondo justo cuando aparece el diálogo, y al cerrarlo la
      persona vuelve a otro lugar del que estaba.
    */
    panelRef.current
      ?.querySelector<HTMLElement>(SELECTOR_FOCUSABLE)
      ?.focus({ preventScroll: true });

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        alCerrar();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;

      const focosables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(SELECTOR_FOCUSABLE),
      );
      if (focosables.length === 0) return;

      const primero = focosables[0];
      const ultimo = focosables[focosables.length - 1];

      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activo, panelRef, alCerrar]);
}
