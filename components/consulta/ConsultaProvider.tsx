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
import type { Producto } from "@/lib/types";
import {
  agregar as agregarAConsulta,
  cambiarCantidad as cambiarCantidadEnConsulta,
  CONSULTA_VACIA,
  quitar as quitarDeConsulta,
  resolverLineas,
  sanearConsulta,
  type ItemConsulta,
  type LineaConsulta,
} from "@/lib/consulta/consulta";
import { PanelConsulta } from "@/components/consulta/PanelConsulta";
import { useAviso } from "@/components/ui/AvisoProvider";
import { rebotarContador, volarALaConsulta } from "@/lib/ui/vueloConsulta";

/**
 * La lista de consulta de la sesión.
 *
 * Va en localStorage y no en sessionStorage —al revés que el comparador—
 * porque son dos intenciones distintas: comparar tres modelos es algo de
 * esta visita, armar una lista de lo que querés preguntar puede empezar un
 * día y mandarse al siguiente.
 *
 * Se guardan slug y cantidad, nunca el producto entero: si el comercio
 * cambia el catálogo, lo guardado no queda viejo. Los slugs que ya no
 * existen se ignoran al leer.
 */

const CLAVE_STORAGE = "zm-consulta";

type ConsultaContextValue = {
  items: ItemConsulta[];
  /** Los productos resueltos, en el orden en que se agregaron */
  lineas: LineaConsulta[];
  /** Productos distintos: es lo que cuenta contra el tope y lo que muestra el header */
  cantidad: number;
  /** false hasta leer localStorage: evita parpadeos y mismatch de hidratación */
  hidratado: boolean;
  estaEnConsulta: (slug: string) => boolean;
  /**
   * `origen` es el botón que se tocó: de ahí sale el clon que vuela hasta el
   * ícono del header. Sin él el producto se agrega igual, solo que sin vuelo.
   */
  agregar: (producto: Producto, cantidad?: number, origen?: HTMLElement | null) => void;
  quitar: (slug: string) => void;
  cambiarCantidad: (slug: string, cantidad: number) => void;
  vaciar: () => void;
  abierto: boolean;
  /** El elemento que abre el panel recibe el foco de vuelta al cerrarse */
  abrir: (origen?: HTMLElement | null) => void;
  cerrar: () => void;
};

const ConsultaContext = createContext<ConsultaContextValue | null>(null);

export function ConsultaProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ItemConsulta[]>(CONSULTA_VACIA);
  const [hidratado, setHidratado] = useState(false);
  const [abierto, setAbierto] = useState(false);

  const { mostrar: mostrarAviso } = useAviso();
  const abridorRef = useRef<HTMLElement | null>(null);

  /*
    Espejo síncrono, mismo motivo que en el comparador: agregar() necesita
    leer el estado ANTES de decidir si hay lugar, y el estado de React
    recién se actualiza en el próximo render. Dos toques en el mismo tick
    leerían los dos la lista vieja y el segundo pisaría al primero.
  */
  const itemsRef = useRef<ItemConsulta[]>(CONSULTA_VACIA);

  const aplicar = useCallback((nuevos: ItemConsulta[]) => {
    itemsRef.current = nuevos;
    setItems(nuevos);
  }, []);

  useEffect(() => {
    try {
      const crudo = localStorage.getItem(CLAVE_STORAGE);
      if (crudo) aplicar(sanearConsulta(JSON.parse(crudo)));
    } catch {
      // Storage bloqueado o JSON corrupto: se arranca con la lista vacía.
    }
    setHidratado(true);
  }, [aplicar]);

  useEffect(() => {
    // Escribir antes de hidratar borraría lo guardado con el estado vacío
    // del primer render.
    if (!hidratado) return;
    try {
      localStorage.setItem(CLAVE_STORAGE, JSON.stringify(items));
    } catch {
      // Sin storage la lista igual funciona, solo no sobrevive al recargar.
    }
  }, [items, hidratado]);

  const agregar = useCallback(
    (producto: Producto, cantidad = 1, origen?: HTMLElement | null) => {
      const resultado = agregarAConsulta(itemsRef.current, producto.slug, cantidad);

      // El tope sí es un aviso: es lo único que la persona no puede deducir
      // mirando la pantalla, porque el producto NO se agregó.
      if (resultado.tipo === "limite") {
        mostrarAviso(resultado.mensaje);
        return;
      }

      aplicar(resultado.items);

      /*
        Acá no va aviso de texto: la confirmación es el vuelo del clon hasta
        el ícono del header, que además muestra a dónde fue el producto.

        Si no se puede volar —movimiento reducido, o el ícono no está a la
        vista— el contador tiene que rebotar igual. El rAF espera al render
        en el que el contador ya existe: al agregar el primer producto, en
        este tick todavía no está en el DOM.
      */
      const volo = volarALaConsulta(origen ?? null);
      if (!volo) requestAnimationFrame(() => rebotarContador());
    },
    [aplicar, mostrarAviso],
  );

  const quitar = useCallback(
    (slug: string) => {
      const producto = resolverLineas(itemsRef.current).find(
        (l) => l.producto.slug === slug,
      )?.producto;
      aplicar(quitarDeConsulta(itemsRef.current, slug));
      if (producto) mostrarAviso(`${producto.nombre} salió de tu consulta`);
    },
    [aplicar, mostrarAviso],
  );

  const cambiarCantidad = useCallback(
    (slug: string, cantidad: number) =>
      aplicar(cambiarCantidadEnConsulta(itemsRef.current, slug, cantidad)),
    [aplicar],
  );

  const vaciar = useCallback(() => aplicar(CONSULTA_VACIA), [aplicar]);

  const abrir = useCallback((origen?: HTMLElement | null) => {
    abridorRef.current = origen ?? null;
    setAbierto(true);
  }, []);

  const cerrar = useCallback(() => {
    setAbierto(false);
    abridorRef.current?.focus();
  }, []);

  const valor = useMemo<ConsultaContextValue>(() => {
    const lineas = resolverLineas(items);
    return {
      items,
      lineas,
      cantidad: lineas.length,
      hidratado,
      estaEnConsulta: (slug) => items.some((i) => i.slug === slug),
      agregar,
      quitar,
      cambiarCantidad,
      vaciar,
      abierto,
      abrir,
      cerrar,
    };
  }, [
    items,
    hidratado,
    agregar,
    quitar,
    cambiarCantidad,
    vaciar,
    abierto,
    abrir,
    cerrar,
  ]);

  return (
    <ConsultaContext.Provider value={valor}>
      {children}
      <PanelConsulta />
    </ConsultaContext.Provider>
  );
}

export function useConsulta(): ConsultaContextValue {
  const ctx = useContext(ConsultaContext);
  if (!ctx) throw new Error("useConsulta debe usarse dentro de <ConsultaProvider>");
  return ctx;
}
