"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Contenedor con scroll horizontal para la tabla de comparación.
 *
 * El overflow se apaga en desktop (lg:overflow-visible) a propósito. Un
 * contenedor con overflow-x:auto es también scrollport vertical —el valor
 * clip se normaliza a hidden cuando el otro eje es auto— y eso deja el
 * encabezado sticky anclado a un scrollport que nunca se mueve: no se
 * pegaría nunca al scrollear la página. En desktop la tabla entra entera en
 * el contenedor, así que sin overflow el encabezado se pega al viewport y
 * la primera columna no necesita desplazarse.
 *
 * De lg para abajo sí hace falta el scroll horizontal, y ahí lo que importa
 * es la columna de atributos pegada a la izquierda.
 */
export function ScrollHorizontal({
  children,
  etiqueta,
}: {
  children: ReactNode;
  etiqueta: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [bordes, setBordes] = useState({
    izquierda: false,
    derecha: false,
    desbordado: false,
  });

  const medir = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const maximo = el.scrollWidth - el.clientWidth;
    setBordes({
      // Margen de 4px: los anchos fraccionarios dejan un resto que no es scroll real.
      desbordado: maximo > 4,
      izquierda: el.scrollLeft > 4,
      derecha: el.scrollLeft < maximo - 4,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    const observer = new ResizeObserver(medir);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", medir);
      observer.disconnect();
    };
  }, [medir]);

  return (
    <div className="relative">
      <div
        ref={ref}
        // Focusable solo cuando hay algo que desplazar: una región que
        // scrollea tiene que poder recorrerse con teclado, pero un tab stop
        // que no hace nada es ruido.
        tabIndex={bordes.desbordado ? 0 : -1}
        role="region"
        aria-label={etiqueta}
        className="overflow-x-auto lg:overflow-visible"
      >
        {children}
      </div>

      {/* Degradados a los costados: avisan que hay más tabla de ese lado */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 left-0 w-8 transition-opacity duration-200 motion-reduce:transition-none ${
          bordes.izquierda ? "opacity-100" : "opacity-0"
        }`}
        style={{ background: "linear-gradient(to right, var(--bg), transparent)" }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 right-0 w-10 transition-opacity duration-200 motion-reduce:transition-none ${
          bordes.derecha ? "opacity-100" : "opacity-0"
        }`}
        style={{ background: "linear-gradient(to left, var(--bg), transparent)" }}
      />

      {bordes.derecha && (
        <p aria-hidden="true" className="type-data mt-3 text-muted lg:hidden">
          Deslizá para ver el resto →
        </p>
      )}
    </div>
  );
}
