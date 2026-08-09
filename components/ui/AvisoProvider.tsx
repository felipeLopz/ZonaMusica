"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * El sistema de avisos del sitio: uno solo, centrado arriba, que baja, se
 * queda tres segundos y se va.
 *
 * Es para lo que la persona NO puede deducir mirando la pantalla: el enlace
 * se copió, el producto salió de la consulta, no se pudo enviar, llegaste al
 * tope del comparador.
 *
 * NO se usa para "agregado a la consulta". Eso lo confirma el vuelo del clon
 * hasta el ícono del header (ver lib/ui/vueloConsulta.ts): son dos mensajes
 * para la misma acción, y el vuelo además dice a dónde fue el producto.
 *
 * Uno a la vez a propósito: si llega otro, reemplaza al anterior. Una pila de
 * avisos apilados tapa la pantalla y ninguno se termina de leer.
 */

const AVISO_MS = 3000;

type AvisoContextValue = {
  /** Muestra un aviso; si ya había uno, lo reemplaza. */
  mostrar: (mensaje: string) => void;
  /** Lo saca antes de tiempo. */
  ocultar: () => void;
};

const AvisoContext = createContext<AvisoContextValue | null>(null);

export function AvisoProvider({ children }: { children: ReactNode }) {
  const [mensaje, setMensaje] = useState<string | null>(null);
  const temporizador = useRef<number | null>(null);

  const limpiarTemporizador = useCallback(() => {
    if (temporizador.current !== null) {
      window.clearTimeout(temporizador.current);
      temporizador.current = null;
    }
  }, []);

  useEffect(() => limpiarTemporizador, [limpiarTemporizador]);

  const ocultar = useCallback(() => {
    limpiarTemporizador();
    setMensaje(null);
  }, [limpiarTemporizador]);

  const mostrar = useCallback(
    (nuevo: string) => {
      limpiarTemporizador();
      setMensaje(nuevo);
      temporizador.current = window.setTimeout(() => setMensaje(null), AVISO_MS);
    },
    [limpiarTemporizador],
  );

  const valor = useMemo(() => ({ mostrar, ocultar }), [mostrar, ocultar]);

  return (
    <AvisoContext.Provider value={valor}>
      {children}

      {/*
        La región viva va SIEMPRE montada, aunque no haya mensaje: si el
        contenedor aria-live apareciera junto con el texto, muchos lectores de
        pantalla no anunciarían el primero. Mismo criterio que el contador de
        la consulta y la barra del comparador.
      */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 top-[4.5rem] z-[79] flex justify-center px-4"
      >
        {mensaje && (
          <div
            // key: si llega un aviso nuevo mientras hay uno, el nodo se
            // reemplaza y la animación de entrada vuelve a correr. Sin key,
            // React reusa el nodo y el segundo aviso aparece sin moverse.
            key={mensaje}
            className="aviso-entra pointer-events-auto flex max-w-[min(30rem,100%)] items-start gap-3 border border-line-strong bg-surface px-4 py-3 shadow-lg"
          >
            <p className="type-data flex-1 text-ink">{mensaje}</p>
            <button
              type="button"
              onClick={ocultar}
              aria-label="Cerrar el aviso"
              className="-my-1 -mr-1 flex h-7 w-7 shrink-0 items-center justify-center text-[18px] leading-none text-muted transition-colors duration-150 hover:text-red"
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>
        )}
      </div>
    </AvisoContext.Provider>
  );
}

export function useAviso(): AvisoContextValue {
  const ctx = useContext(AvisoContext);
  if (!ctx) throw new Error("useAviso debe usarse dentro de <AvisoProvider>");
  return ctx;
}
