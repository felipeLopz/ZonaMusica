"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFocoAtrapado } from "@/lib/ui/useFocoAtrapado";

/**
 * Cáscara del modal de vista rápida. El contenido lo arma el Server
 * Component de la ruta interceptada (app/@modal/(.)catalogo/[slug]) y entra
 * como children: acá no se decide qué se muestra, solo cómo se comporta la
 * capa.
 *
 * Las cuatro formas de cerrar terminan en el mismo router.back(): la × , el
 * clic en el fondo, Escape y el botón atrás del navegador. Que todo sea un
 * "atrás" es lo que hace que el catálogo quede como estaba —filtros, página
 * y scroll—, porque nunca se desmontó: sigue vivo abajo, en el slot children.
 *
 * Las animaciones van en CSS (sección MODAL DE VISTA RÁPIDA de globals.css)
 * y no en framer-motion a propósito. Cerrar es una navegación real, así que
 * el nodo se desmonta apenas se dispara: no hay ventana para una animación
 * de salida, y meter AnimatePresence para simularla obligaba a un estado de
 * "cerrando" que no aporta. De paso, prefers-reduced-motion queda resuelto
 * de forma declarativa, sin JS que pueda diferir entre servidor y cliente.
 */
export function ModalProducto({
  tituloId,
  children,
}: {
  /** id del <h2> con el nombre del producto: es el aria-labelledby del diálogo */
  tituloId: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const panelRef = useRef<HTMLDivElement>(null);
  const disparadorRef = useRef<HTMLElement | null>(null);

  const cerrar = useCallback(() => router.back(), [router]);

  /*
    Va declarado ANTES de useFocoAtrapado a propósito: los efectos corren en
    orden de declaración, así que este alcanza a leer el activeElement real
    —la tarjeta que abrió el modal— antes de que el foco atrapado lo mueva
    adentro del panel. Al desmontar (o sea, al cerrar de cualquiera de las
    cuatro formas) se lo devuelve.
  */
  useEffect(() => {
    const activo = document.activeElement;
    if (activo instanceof HTMLElement && activo !== document.body) {
      disparadorRef.current = activo;
    }
    return () => {
      const disparador = disparadorRef.current;
      // isConnected: si el catálogo cambió de filtros mientras el modal
      // estaba abierto, esa tarjeta puede ya no existir. Sin la guarda,
      // focus() sobre un nodo huérfano manda el foco al principio del documento.
      if (disparador?.isConnected) disparador.focus();
    };
  }, []);

  // Bloqueo de scroll de fondo, ciclo de Tab y cierre con Escape: el mismo
  // hook que usan la hoja de filtros y el panel de consulta. Va siempre
  // activo porque este componente solo existe con el modal abierto.
  useFocoAtrapado(panelRef, true, cerrar);

  /*
    Después de useFocoAtrapado, que manda el foco al primer elemento
    focusable (sería la ×). Al foco lo queremos en el panel: con
    aria-labelledby, el lector de pantalla anuncia el nombre del producto y
    el rol de diálogo en vez de leer "Cerrar, botón" sin contexto.

    preventScroll es obligatorio acá: sin él, el navegador scrollea el
    documento para dejar visible lo que recibe el foco. Como el panel es
    fixed y ocupa casi todo el alto, ese "dejarlo visible" mandaba la página
    al fondo y después la subía de vuelta — el salto que se veía al abrir el
    modal. El panel ya está a la vista por definición: no hay nada que
    scrollear.
  */
  useEffect(() => {
    panelRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="fixed inset-0 z-[78] flex items-end justify-center sm:items-center sm:p-6">
      {/* Clic afuera para cerrar. Sin foco propio: no puede meterse en el
          ciclo de Tab del panel (mismo criterio que el resto de los diálogos). */}
      <div
        aria-hidden="true"
        onClick={cerrar}
        className="modal-fondo absolute inset-0"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        tabIndex={-1}
        className="modal-panel relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-lg bg-surface outline-none sm:max-h-[88vh] sm:max-w-[900px] sm:rounded-none sm:border sm:border-line-strong"
      >
        {/* Tirador: solo en la hoja mobile, donde comunica "esto se arrastra
            desde abajo". En desktop el panel está centrado y no aplica. */}
        <div
          aria-hidden="true"
          className="flex shrink-0 justify-center pb-1 pt-3 sm:hidden"
        >
          <span className="h-1 w-10 rounded-full bg-muted" />
        </div>

        <button
          type="button"
          onClick={cerrar}
          aria-label="Cerrar la vista rápida"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center bg-surface text-[22px] leading-none text-ink transition-colors duration-150 hover:text-red"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
