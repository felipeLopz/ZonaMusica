"use client";

import { useEffect, useRef, useState } from "react";

/**
 * La última palabra del titular, rotando entre las categorías del local.
 *
 * ACCESIBILIDAD: el <h1> tiene que exponer un texto estable y completo. Un
 * lector de pantalla que anuncia la palabra cada 4 segundos es insoportable,
 * y un buscador que indexa "guitarras" o "teclados" según el instante en que
 * pasó no sirve de nada.
 *
 * Se resuelve en dos partes, y las dos hacen falta:
 *
 * 1. El <h1> lleva un aria-label con la frase completa y fija. Ese es el
 *    nombre accesible, y no depende de lo que haya adentro.
 * 2. Acá va aria-hidden sobre la palabra que rota, para que el cambio no se
 *    anuncie mientras la persona está leyendo otra cosa.
 *
 * El primer intento fue poner la palabra fija en un sr-only al lado de la que
 * rota. NO funciona, y se ve en el árbol de accesibilidad: el nombre del
 * encabezado quedaba "...tus guitarrasteclados en un solo lado", con las dos
 * palabras pegadas. aria-hidden saca el nodo del árbol, pero el texto se
 * seguía sumando al nombre del ancestro — y los buscadores directamente
 * ignoran aria-hidden, así que en el HTML indexable quedaba el engendro.
 *
 * Sin el sr-only, el texto del DOM es el de la palabra visible, que en el
 * render del servidor es siempre la primera de la lista: eso es lo que
 * indexan los buscadores.
 */
export function PalabraRotativa({
  palabras,
  className = "",
}: {
  palabras: string[];
  className?: string;
}) {
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const contenedorRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (palabras.length < 2 || pausado) return;

    // Con movimiento reducido no rota: se queda en la primera palabra, que
    // es además la que anuncia el texto accesible.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ciclo = leerCiclo();
    const id = window.setInterval(
      () => setIndice((i) => (i + 1) % palabras.length),
      ciclo,
    );
    return () => window.clearInterval(id);
  }, [palabras.length, pausado]);

  return (
    <span
      ref={contenedorRef}
      className={`palabra-rotativa ${className}`}
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
    >
      {/*
        key en el índice: al cambiar, React reemplaza el nodo y la animación
        de entrada vuelve a correr sola, sin timers ni estado de "saliendo".
      */}
      <span aria-hidden="true" className="palabra-rotativa__vista">
        <span key={indice} className="palabra-rotativa__palabra">
          {palabras[indice]}
        </span>
      </span>
    </span>
  );
}

/** Lee el ciclo del token CSS para no repetir el número acá. */
function leerCiclo(): number {
  const crudo = getComputedStyle(document.documentElement)
    .getPropertyValue("--mov-palabra")
    .trim();
  const n = parseFloat(crudo);
  if (Number.isNaN(n)) return 4200;
  return crudo.endsWith("ms") ? n : n * 1000;
}
