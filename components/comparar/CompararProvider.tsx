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
import type { CategoriaId, Producto } from "@/lib/types";
import { PRODUCTOS } from "@/lib/data/productos";
import { getCategoria } from "@/lib/data/categorias";
import { hrefComparar } from "@/lib/comparar/comparar";
import {
  alternar as alternarSeleccion,
  quitar as quitarDeSeleccion,
  reemplazarPor,
  sanearSeleccion,
  SELECCION_VACIA,
  type Seleccion,
} from "@/lib/comparar/seleccion";
import { useFocoAtrapado } from "@/lib/ui/useFocoAtrapado";
import { useAviso } from "@/components/ui/AvisoProvider";
import { Button } from "@/components/ui/Button";

/**
 * Selección del comparador, viva mientras dure la pestaña.
 *
 * Va en sessionStorage y no en localStorage a propósito: elegir 3 modelos
 * para comparar es una intención de esta visita, no una preferencia. Tiene
 * que sobrevivir al ir y volver del catálogo a las fichas, y no aparecer
 * colgada la semana que viene.
 */

const CLAVE_STORAGE = "zm-comparar";

type CompararContextValue = {
  seleccion: Seleccion;
  /** Los productos resueltos, en el orden de la selección */
  productos: Producto[];
  /** false hasta leer sessionStorage: evita parpadeos y mismatch de hidratación */
  hidratado: boolean;
  href: string;
  estaSeleccionado: (slug: string) => boolean;
  alternar: (producto: Producto) => void;
  quitar: (slug: string) => void;
  vaciar: () => void;
  /** Reemplaza la selección con la de un enlace compartido */
  sincronizar: (slugs: string[]) => void;
};

const CompararContext = createContext<CompararContextValue | null>(null);

export function CompararProvider({ children }: { children: ReactNode }) {
  const [seleccion, setSeleccion] = useState<Seleccion>(SELECCION_VACIA);
  const [hidratado, setHidratado] = useState(false);
  const [conflicto, setConflicto] = useState<Producto | null>(null);
  const { mostrar: mostrarAviso } = useAviso();

  /*
    Espejo síncrono de la selección. Las reglas de alternar() necesitan leer
    el estado ANTES de decidir, y el estado de React recién se actualiza en
    el próximo render: dos toques en el mismo tick (dos tarjetas seguidas)
    leerían los dos la selección vieja y el segundo pisaría al primero.
    El updater funcional no sirve acá porque decidir puede disparar efectos
    (aviso, diálogo) y los updaters tienen que ser puros.
  */
  const seleccionRef = useRef<Seleccion>(SELECCION_VACIA);

  const aplicar = useCallback((nueva: Seleccion) => {
    seleccionRef.current = nueva;
    setSeleccion(nueva);
  }, []);

  useEffect(() => {
    try {
      const crudo = sessionStorage.getItem(CLAVE_STORAGE);
      if (crudo) aplicar(sanearSeleccion(JSON.parse(crudo)));
    } catch {
      // Storage bloqueado o JSON corrupto: se arranca sin selección.
    }
    setHidratado(true);
  }, [aplicar]);

  useEffect(() => {
    // Escribir antes de hidratar borraría lo guardado con el estado vacío
    // del primer render.
    if (!hidratado) return;
    try {
      sessionStorage.setItem(CLAVE_STORAGE, JSON.stringify(seleccion.slugs));
    } catch {
      // Sin storage la selección igual funciona, solo no sobrevive al recargar.
    }
  }, [seleccion, hidratado]);

  const alternar = useCallback(
    (producto: Producto) => {
      const resultado = alternarSeleccion(seleccionRef.current, producto);
      if (resultado.tipo === "limite") {
        mostrarAviso(resultado.mensaje);
        return;
      }
      if (resultado.tipo === "otra-categoria") {
        // No se toca la selección: se pregunta primero.
        setConflicto(resultado.producto);
        return;
      }
      aplicar(resultado.seleccion);
    },
    [aplicar, mostrarAviso],
  );

  const quitar = useCallback(
    (slug: string) => aplicar(quitarDeSeleccion(seleccionRef.current, slug)),
    [aplicar],
  );

  const vaciar = useCallback(() => aplicar(SELECCION_VACIA), [aplicar]);

  const sincronizar = useCallback(
    (slugs: string[]) => {
      const nueva = sanearSeleccion(slugs);
      // Evita un re-render (y un ciclo de efectos) si ya coinciden.
      if (nueva.slugs.join(",") === seleccionRef.current.slugs.join(",")) return;
      aplicar(nueva);
    },
    [aplicar],
  );

  const confirmarCambio = useCallback(() => {
    if (conflicto) aplicar(reemplazarPor(conflicto));
    setConflicto(null);
  }, [conflicto, aplicar]);

  const valor = useMemo<CompararContextValue>(() => {
    const productos = seleccion.slugs
      .map((slug) => PRODUCTOS.find((p) => p.slug === slug))
      .filter((p): p is Producto => p !== undefined);

    return {
      seleccion,
      productos,
      hidratado,
      href: hrefComparar(seleccion.slugs),
      estaSeleccionado: (slug) => seleccion.slugs.includes(slug),
      alternar,
      quitar,
      vaciar,
      sincronizar,
    };
  }, [seleccion, hidratado, alternar, quitar, vaciar, sincronizar]);

  return (
    <CompararContext.Provider value={valor}>
      {children}
      {conflicto && (
        <DialogoCategoria
          producto={conflicto}
          categoriaActual={seleccion.categoria}
          alCancelar={() => setConflicto(null)}
          alConfirmar={confirmarCambio}
        />
      )}
    </CompararContext.Provider>
  );
}

export function useComparar(): CompararContextValue {
  const ctx = useContext(CompararContext);
  if (!ctx) throw new Error("useComparar debe usarse dentro de <CompararProvider>");
  return ctx;
}

/**
 * Confirmación de cambio de categoría. Existe porque vaciar la selección en
 * silencio sería destruir trabajo del usuario sin avisar: quien juntó tres
 * guitarras y toca "Comparar" en un pedal tiene que poder arrepentirse.
 */
function DialogoCategoria({
  producto,
  categoriaActual,
  alCancelar,
  alConfirmar,
}: {
  producto: Producto;
  categoriaActual: CategoriaId | null;
  alCancelar: () => void;
  alConfirmar: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useFocoAtrapado(panelRef, true, alCancelar);

  const nombreActual = categoriaActual
    ? getCategoria(categoriaActual)?.nombre.toLowerCase()
    : undefined;
  const nombreNueva = getCategoria(producto.categoria)?.nombre.toLowerCase();

  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-center sm:items-center">
      {/* Clic afuera para cerrar. Sin foco propio: el teclado cierra con
          Escape y este div no puede meterse en el ciclo de Tab del panel. */}
      <div
        aria-hidden="true"
        onClick={alCancelar}
        className="modal-fondo absolute inset-0"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialogo-categoria-titulo"
        className="escala-suave relative w-full max-w-md border border-line-strong bg-bg p-6 sm:p-7"
      >
        <h2 id="dialogo-categoria-titulo" className="type-h3 text-ink">
          Es de otra categoría
        </h2>
        <p className="mt-3 text-muted">
          {nombreActual
            ? `Estás comparando ${nombreActual}. Para sumar ${producto.nombre} hay que vaciar la selección y empezar de nuevo con ${nombreNueva}.`
            : `Para sumar ${producto.nombre} hay que vaciar la selección y empezar de nuevo.`}
        </p>

        {/* Cancelar va primero en el DOM para que sea lo que recibe el foco
            al abrir: un Enter reflejo no puede vaciar la selección. El orden
            visual se invierte con flex y queda igual en las dos pantallas. */}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="secundaria" onClick={alCancelar} className="flex-1">
            Cancelar
          </Button>
          <Button onClick={alConfirmar} className="flex-1">
            Vaciar y empezar
          </Button>
        </div>
      </div>
    </div>
  );
}
