"use client";

import { useEffect, useState } from "react";

/**
 * Los puntos del costado que marcan en qué sección de la home estás.
 *
 * SOLO en la home y SOLO en desktop. En mobile el borde derecho ya está
 * ocupado por el FAB de WhatsApp y la barra del comparador, y una columna de
 * puntos ahí es una cuarta cosa fija peleando por el mismo lugar.
 *
 * Cada punto es un enlace real con texto accesible, no un div con onClick:
 * así funciona con teclado, se puede abrir en pestaña nueva y el salto a la
 * sección lo hace el navegador (respetando scroll-behavior y el
 * prefers-reduced-motion del sistema, sin JS de por medio).
 *
 * Va centrado verticalmente pero con un tope abajo, para no chocar con el
 * FAB que vive en la esquina inferior derecha.
 */

type Seccion = { id: string; nombre: string };

const SECCIONES: Seccion[] = [
  { id: "hero", nombre: "Inicio" },
  { id: "categorias", nombre: "Categorías" },
  { id: "marcas", nombre: "Marcas" },
  { id: "destacados", nombre: "Destacados" },
  { id: "financiacion", nombre: "Financiación" },
  { id: "ubicacion", nombre: "Dónde estamos" },
];

export function PuntosSeccion() {
  const [activa, setActiva] = useState<string>(SECCIONES[0].id);

  useEffect(() => {
    const elementos = SECCIONES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elementos.length === 0) return;

    /*
      Observer propio y no el compartido de useEntradaEnViewport: aquel da de
      baja al elemento apenas entra (las animaciones de entrada corren una
      vez), y acá necesitamos justo lo contrario — seguir escuchando todo el
      scroll, para arriba y para abajo.

      rootMargin recorta la ventana a una franja central: sin eso, con dos
      secciones visibles a la vez la marca saltaba a la de abajo apenas
      asomaba un píxel.
    */
    const observador = new IntersectionObserver(
      (entradas) => {
        const visible = entradas
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiva(visible.target.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );

    elementos.forEach((el) => observador.observe(el));
    return () => observador.disconnect();
  }, []);

  return (
    <nav
      aria-label="Secciones de la página"
      // bottom-32 deja libre la esquina del FAB; el centrado es sobre el
      // espacio que queda, no sobre la ventana entera.
      className="pointer-events-none fixed right-6 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
    >
      <ul className="pointer-events-auto flex flex-col items-center gap-4">
        {SECCIONES.map((seccion) => {
          const esActiva = seccion.id === activa;
          return (
            <li key={seccion.id}>
              <a
                href={`#${seccion.id}`}
                aria-current={esActiva ? "true" : undefined}
                className="group flex h-6 w-6 items-center justify-center"
              >
                <span className="sr-only">Ir a {seccion.nombre}</span>
                <span
                  aria-hidden="true"
                  className={`punto-seccion ${esActiva ? "punto-seccion--activo" : ""}`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
