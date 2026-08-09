"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

/**
 * Un solo IntersectionObserver para todas las entradas al scroll del sitio,
 * en vez de uno por elemento.
 *
 * Trece tarjetas, ocho títulos de sección y los puntos de navegación de la
 * home darían más de veinte observers haciendo el mismo trabajo. Uno solo,
 * compartido, con los elementos entrando y saliendo de su lista.
 *
 * Los elementos se dan de baja al entrar: estas animaciones corren una sola
 * vez, no cada vez que se scrollea para arriba y para abajo.
 */

const MARGEN = "-60px";

type Callback = () => void;

let observador: IntersectionObserver | null = null;
const suscriptos = new Map<Element, Callback>();

function obtenerObservador(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return null;
  }
  if (!observador) {
    observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          const cb = suscriptos.get(entrada.target);
          if (!cb) continue;
          // Baja antes de avisar: la animación corre una vez y nada más.
          suscriptos.delete(entrada.target);
          observador?.unobserve(entrada.target);
          cb();
        }
      },
      { rootMargin: MARGEN },
    );
  }
  return observador;
}

/**
 * Devuelve true la primera vez que `ref` entra en viewport, y se queda en
 * true. Sin IntersectionObserver (o en el render del servidor) arranca en
 * true: mejor mostrar el estado final que esconder contenido.
 */
export function useEntradaEnViewport(ref: RefObject<Element | null>): boolean {
  const [entro, setEntro] = useState(false);
  const yaAviso = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const obs = obtenerObservador();
    if (!obs) {
      setEntro(true);
      return;
    }

    const avisar = () => {
      if (yaAviso.current) return;
      yaAviso.current = true;
      setEntro(true);
    };

    suscriptos.set(el, avisar);
    obs.observe(el);

    return () => {
      suscriptos.delete(el);
      obs.unobserve(el);
    };
  }, [ref]);

  return entro;
}
