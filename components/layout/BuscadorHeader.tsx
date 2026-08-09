"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useBuscador, hrefDeBusqueda } from "@/lib/catalogo/useBuscador";
import { SugerenciasLista } from "@/components/catalogo/SugerenciasLista";
import { IconBuscar } from "@/components/ui/Icons";

/**
 * El contenido de la celda de búsqueda cuando está expandida: la lupa, el
 * input y la × para cerrar.
 *
 * No sabe nada de cómo se expande. El ancho lo maneja el Header con la celda
 * que lo contiene (ver .celda-buscar en globals.css); acá adentro todo se
 * adapta al espacio que haya.
 *
 * La lógica es la misma que la del buscador del catálogo —mismo hook— pero
 * con un final distinto: acá no hay grid abajo que refiltrar, así que
 * escribir no navega y Enter lleva a /catalogo con la búsqueda puesta.
 */
export function BuscadorHeader({
  abierto,
  alCerrar,
}: {
  abierto: boolean;
  alCerrar: () => void;
}) {
  const router = useRouter();

  const buscador = useBuscador({
    valorInicial: "",
    alEnviar: (valor) => {
      router.push(hrefDeBusqueda(valor));
      alCerrar();
    },
    // Elegir una sugerencia ya navega sola dentro del hook; lo único que
    // falta acá es cerrar la celda.
    alCerrarPorSeleccion: alCerrar,
  });

  const { inputRef } = buscador;

  /*
    El foco entra al input al abrir.

    preventScroll es obligatorio: sin él el navegador scrollea para dejar
    visible lo que enfoca, y la página se mueve sola. En este proyecto ya
    mordió dos veces —el modal de vista rápida y los paneles— así que va
    explícito en todos lados.
  */
  useEffect(() => {
    if (abierto) inputRef.current?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [abierto]);

  return (
    <div ref={buscador.wrapperRef} className="flex h-full w-full items-center">
      <label htmlFor={buscador.idInput} className="sr-only">
        Buscar productos
      </label>

      <IconBuscar
        aria-hidden="true"
        className="ml-4 h-[18px] w-[18px] shrink-0 text-muted sm:ml-5"
      />

      {/*
        relative acá y no en la celda: las sugerencias se alinean al borde
        izquierdo del input, no al de la celda. min-w-0 para que el input
        pueda achicarse mientras la celda se está expandiendo, en vez de
        forzar un ancho mínimo que empujaría a las celdas de al lado.
      */}
      <div className="relative h-full min-w-0 flex-1">
        <input
          {...buscador.propsInput}
          onKeyDown={(e) => {
            // Escape con el desplegable abierto lo cierra y frena acá (lo
            // hace el hook). Si no había nada abierto, cierra la celda: es
            // lo que se espera del segundo Escape.
            buscador.propsInput.onKeyDown(e);
            if (e.key === "Escape" && !e.defaultPrevented) {
              e.preventDefault();
              alCerrar();
            }
          }}
          placeholder="Buscar por nombre, marca o tag…"
          // Sin borde ni fondo propios: el control es la celda entera, que ya
          // está delimitada por sus líneas divisorias. Un recuadro adentro de
          // otro recuadro es ruido.
          className="h-full w-full border-0 bg-transparent px-3 text-[15px] text-ink outline-none placeholder:text-muted"
        />

        {buscador.mostrarPopup && (
          <SugerenciasLista
            resultado={buscador.resultado}
            activeIndex={buscador.activeIndex}
            idListbox={buscador.idListbox}
            idOpcion={buscador.idOpcion}
            onHover={buscador.setActiveIndex}
            onElegir={buscador.elegir}
            texto={buscador.valor}
            /*
              Alineadas al borde izquierdo del input y libres de ser más
              anchas que él: con la celda a medio expandir, o en un viewport
              angosto, el input puede quedar más angosto que el contenido de
              una sugerencia. min-w-[22rem] le da piso, y max-w-[calc()] evita
              que se escape del viewport por la derecha.
            */
            className="absolute left-0 top-full z-10 mt-px max-h-[70vh] w-max min-w-[22rem] max-w-[calc(100vw-2rem)] overflow-y-auto border border-line-strong bg-bg shadow-lg sm:max-h-[26rem]"
          />
        )}
      </div>

      <button
        type="button"
        onClick={alCerrar}
        aria-label="Cerrar la búsqueda"
        className="flex h-full min-w-[44px] shrink-0 items-center justify-center text-[22px] leading-none text-muted transition-colors duration-150 hover:text-red"
      >
        <span aria-hidden="true">×</span>
      </button>

      <p aria-live="polite" className="sr-only">
        {buscador.anuncio}
      </p>
    </div>
  );
}
