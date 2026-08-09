"use client";

import { useRef, useState } from "react";
import type { Producto } from "@/lib/types";
import { IconCheck, IconPlus } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { SelectorCantidad } from "@/components/consulta/SelectorCantidad";
import { useConsulta } from "@/components/consulta/ConsultaProvider";
import { useIman } from "@/lib/ui/useIman";

/**
 * "Agregar a mi consulta". Nunca dice carrito ni comprar: no hay pago en
 * ningún paso, y prometerlo para después no cumplirlo es la peor forma de
 * perder a alguien que ya estaba interesado.
 *
 * Dos presentaciones:
 * - `card`: media tarjeta, discreto, convive con la casilla de comparar.
 * - `ficha`: botón primario con selector de cantidad al lado.
 *
 * Cuando el producto ya está en la lista el botón cambia de acción: en vez
 * de sumar otra unidad sin querer desde la grilla, abre el panel para que
 * la persona vea lo que ya tiene.
 */

export function AgregarConsultaCard({ producto }: { producto: Producto }) {
  const { agregar, estaEnConsulta, abrir, hidratado } = useConsulta();
  const ref = useRef<HTMLButtonElement>(null);
  const dentro = hidratado && estaEnConsulta(producto.slug);

  return (
    <button
      ref={ref}
      type="button"
      // ref.current es el origen del vuelo: de este botón sale el clon.
      onClick={() => (dentro ? abrir(ref.current) : agregar(producto, 1, ref.current))}
      aria-label={
        dentro
          ? `${producto.nombre} está en tu consulta. Abrir la consulta`
          : `Agregar ${producto.nombre} a mi consulta`
      }
      className="type-data flex w-full items-center justify-center gap-2 px-3 py-2.5 text-ink transition-colors duration-150 hover:text-red"
    >
      {dentro ? (
        <IconCheck className="h-4 w-4 shrink-0" />
      ) : (
        <IconPlus className="h-4 w-4 shrink-0" />
      )}
      {dentro ? "En tu consulta" : "Agregar"}
    </button>
  );
}

export function AgregarConsultaFicha({ producto }: { producto: Producto }) {
  const { agregar } = useConsulta();
  const [cantidad, setCantidad] = useState(1);
  const contenedorRef = useRef<HTMLDivElement>(null);
  // El imán va sobre el botón solo, no sobre el contenedor: si no, el
  // selector de cantidad se movería con él y se leería como que se desarma
  // el bloque entero. Es el CTA principal de la ficha, el segundo (y último)
  // lugar del sitio con imán.
  const imanRef = useRef<HTMLDivElement>(null);
  useIman(imanRef);

  /*
    El origen del vuelo se busca en el DOM en vez de con un ref sobre el
    Button, porque Button no reenvía refs (y agregarle forwardRef solo para
    esto tocaría el componente que usa todo el sitio). El contenedor sí es
    nuestro, y adentro el botón primario es único.
  */
  const origenDelVuelo = () =>
    contenedorRef.current?.querySelector<HTMLElement>(".btn-zm--primaria") ?? null;

  return (
    <div ref={contenedorRef} className="flex flex-wrap items-center gap-3">
      <SelectorCantidad
        cantidad={cantidad}
        onCambiar={(n) => setCantidad(Math.max(1, n))}
        etiqueta={producto.nombre}
      />
      <div ref={imanRef}>
        <Button
          onClick={() => agregar(producto, cantidad, origenDelVuelo())}
          icon={<IconPlus className="h-4 w-4" />}
        >
          Agregar a mi consulta
        </Button>
      </div>
    </div>
  );
}
