"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import { CATEGORIA_ICONOS } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { useComparar } from "@/components/comparar/CompararProvider";
import { MAX_COMPARAR, MIN_COMPARAR } from "@/lib/comparar/comparar";
import { tieneFotoReal } from "@/lib/producto";

/**
 * Barra fija con la selección activa.
 *
 * Publica su alto en la variable CSS --barra-comparar-h para que el resto
 * de los elementos fijos del sitio (la barra de precio de la ficha mobile,
 * el botón de filtros del catálogo) se corran hacia arriba en vez de quedar
 * tapados. El FAB de WhatsApp directamente se esconde: la barra ya ocupa el
 * borde inferior completo y tiene su propia acción primaria.
 *
 * El alto se mide, no se hardcodea: cambia entre mobile y desktop según en
 * cuántas líneas se acomode el contenido.
 */
// useLayoutEffect no existe en el render del servidor; el efecto normal
// alcanza porque ahí no hay nada que medir.
const useEfectoDeMedicion =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

function publicarAlto(alto: string) {
  document.documentElement.style.setProperty("--barra-comparar-h", alto);
}

export function BarraComparar() {
  const { productos, quitar, vaciar, href } = useComparar();
  const barraRef = useRef<HTMLDivElement>(null);
  const visible = productos.length > 0;
  const suficientes = productos.length >= MIN_COMPARAR;

  /*
    En efecto de layout y no en el ResizeObserver: el alto tiene que quedar
    publicado en el mismo commit en que la barra cambia de tamaño (aparece,
    suma un producto). Con el observer solo, el resto de los elementos fijos
    quedaba un frame encimado.
  */
  useEfectoDeMedicion(() => {
    const el = barraRef.current;
    publicarAlto(visible && el ? `${el.offsetHeight}px` : "0px");
  }, [visible, productos.length]);

  // El observer cubre lo que no dispara un render propio: rotar el teléfono
  // o achicar la ventana cambia en cuántas líneas se acomoda la barra.
  useEffect(() => {
    const el = barraRef.current;
    if (!visible || !el) return;

    const observer = new ResizeObserver(() => publicarAlto(`${el.offsetHeight}px`));
    observer.observe(el);
    return () => {
      observer.disconnect();
      publicarAlto("0px");
    };
  }, [visible]);

  // Región viva siempre montada: si apareciera junto con la barra, muchos
  // lectores de pantalla no anunciarían el primer cambio.
  const anuncio =
    productos.length === 0
      ? ""
      : `${productos.length} de ${MAX_COMPARAR} productos seleccionados para comparar.${
          suficientes ? "" : " Elegí al menos 2."
        }`;

  return (
    <>
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      {/* Deja aire al final del documento para que la barra no tape el
          contenido de ninguna página. */}
      <div aria-hidden="true" style={{ height: "var(--barra-comparar-h, 0px)" }} />

      {visible && (
        <div
          ref={barraRef}
          aria-label="Comparador"
          role="region"
          className="fixed inset-x-0 bottom-0 z-[45] border-t border-line-strong bg-surface shadow-lg"
        >
          <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-4 gap-y-2 px-5 py-2.5 sm:px-8 sm:py-3">
            <ul className="flex items-center gap-2">
              {productos.map((producto) => {
                const Icono = CATEGORIA_ICONOS[producto.categoria];
                const conFoto = tieneFotoReal(producto);
                return (
                  <li key={producto.id} className="relative">
                    <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden border border-line bg-art sm:h-12 sm:w-12">
                      {conFoto ? (
                        <Image
                          src={producto.imagenes[0]}
                          alt={producto.nombre}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      ) : (
                        <Icono
                          className="h-5 w-5 text-muted"
                          role="img"
                          aria-hidden={false}
                          aria-label={producto.nombre}
                        />
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => quitar(producto.slug)}
                      aria-label={`Quitar ${producto.nombre} de la comparación`}
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center border border-muted bg-bg text-[12px] leading-none text-ink transition-colors duration-150 hover:border-red hover:text-red"
                    >
                      <span aria-hidden="true">×</span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="type-data text-muted">
              Comparar ({productos.length})
            </p>

            <div className="ml-auto flex items-center gap-5">
              <Button variant="terciaria" size="sm" onClick={vaciar}>
                Vaciar
              </Button>

              {/* El LED es el único del sitio: apagado comunica que todavía
                  faltan productos para poder comparar (ver globals.css). */}
              <Button
                size="sm"
                href={suficientes ? href : undefined}
                disabled={!suficientes}
                led={suficientes ? "on" : "off"}
              >
                Ver comparación
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
