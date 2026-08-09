"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * El imán del cursor: el elemento se corre unos píxeles hacia el puntero
 * cuando está cerca.
 *
 * SOLO para los CTA principales (hero y ficha de producto). Si todos los
 * botones siguieran al mouse, mover el cursor por la página haría temblar
 * la interfaz entera y el gesto dejaría de significar nada.
 *
 * Solo con puntero fino: en touch no hay cursor que seguir, y el efecto
 * además no engancha ningún evento ahí.
 */

/** Radio alrededor del elemento dentro del cual empieza a atraer, en px. */
const RADIO = 90;

function leerMaximo(): number {
  const crudo = getComputedStyle(document.documentElement)
    .getPropertyValue("--mov-iman-max")
    .trim();
  const n = parseFloat(crudo);
  return Number.isNaN(n) ? 8 : n;
}

export function useIman(ref: RefObject<HTMLElement | null>): void {
  // El frame pendiente y la última posición del mouse viven en refs: mover
  // el mouse no tiene por qué provocar un solo re-render de React.
  const frame = useRef<number | null>(null);
  const posicion = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const finoYConHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finoYConHover.matches || menosMovimiento.matches) return;

    const maximo = leerMaximo();

    const aplicar = () => {
      frame.current = null;
      const caja = el.getBoundingClientRect();
      const cx = caja.left + caja.width / 2;
      const cy = caja.top + caja.height / 2;
      const dx = posicion.current.x - cx;
      const dy = posicion.current.y - cy;

      // Distancia al borde de la caja, no al centro: si no, un botón ancho
      // atraería desde mucho más lejos por los costados que por arriba.
      const fueraX = Math.max(0, Math.abs(dx) - caja.width / 2);
      const fueraY = Math.max(0, Math.abs(dy) - caja.height / 2);
      const distancia = Math.hypot(fueraX, fueraY);

      if (distancia > RADIO) {
        el.style.transform = "";
        el.style.willChange = "";
        return;
      }

      // Cerca atrae más, lejos casi nada.
      const fuerza = 1 - distancia / RADIO;
      const largo = Math.hypot(dx, dy) || 1;
      const x = (dx / largo) * maximo * fuerza;
      const y = (dy / largo) * maximo * fuerza;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    };

    const onMove = (e: PointerEvent) => {
      posicion.current = { x: e.clientX, y: e.clientY };
      // Throttle por rAF: un pointermove puede llegar cientos de veces por
      // segundo y no tiene sentido recalcular más de una vez por frame.
      if (frame.current === null) {
        el.style.willChange = "transform";
        frame.current = requestAnimationFrame(aplicar);
      }
    };

    const soltar = () => {
      el.style.transform = "";
      el.style.willChange = "";
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("blur", soltar);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", soltar);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      soltar();
    };
  }, [ref]);
}
