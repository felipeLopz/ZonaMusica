"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CATEGORIA_ICONOS } from "@/components/ui/Icons";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { SelectorCantidad } from "@/components/consulta/SelectorCantidad";
import { useConsulta } from "@/components/consulta/ConsultaProvider";
import { useFocoAtrapado } from "@/lib/ui/useFocoAtrapado";
import { formatearPrecio } from "@/lib/formato";
import { MAX_CONSULTA } from "@/lib/consulta/consulta";
import { tieneFotoReal } from "@/lib/producto";

/**
 * Panel de la consulta: entra desde la derecha en desktop y desde abajo en
 * mobile, que es de donde la gente espera que aparezca en cada formato.
 *
 * El comportamiento de teclado es el mismo que el panel de filtros del
 * catálogo, y por el mismo hook: bloquea el scroll de fondo, manda el foco
 * adentro, cicla el Tab y cierra con Escape. El foco vuelve al botón que lo
 * abrió, que lo maneja el provider.
 */
export function PanelConsulta() {
  const { abierto, cerrar, lineas, quitar, cambiarCantidad, vaciar } = useConsulta();
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [esAncho, setEsAncho] = useState(false);

  useFocoAtrapado(panelRef, abierto, cerrar);

  // De dónde entra el panel. Se mide en vez de asumir, porque la animación
  // de framer-motion no entiende de breakpoints de CSS.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 640px)");
    const leer = () => setEsAncho(mq.matches);
    leer();
    mq.addEventListener("change", leer);
    return () => mq.removeEventListener("change", leer);
  }, []);

  const desplazado = reduce
    ? {}
    : esAncho
      ? { x: "100%" }
      : { y: "100%" };

  return (
    <AnimatePresence>
      {abierto && (
        <>
          <motion.div
            aria-hidden="true"
            onClick={cerrar}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[75] bg-ink/40"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="consulta-titulo"
            initial={desplazado}
            animate={{ x: 0, y: 0 }}
            exit={desplazado}
            transition={{ duration: 0.3, ease: [0.22, 0.6, 0.3, 1] }}
            className="fixed inset-x-0 bottom-0 z-[75] flex max-h-[88vh] flex-col bg-bg sm:inset-y-0 sm:left-auto sm:right-0 sm:max-h-none sm:w-[26rem] sm:border-l sm:border-line"
          >
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
              <div>
                <h2 id="consulta-titulo" className="type-h3 text-ink">
                  Mi consulta
                </h2>
                {lineas.length > 0 && (
                  <DataLabel className="mt-1 block text-muted">
                    {lineas.length} de {MAX_CONSULTA} productos
                  </DataLabel>
                )}
              </div>
              <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar mi consulta"
                className="flex h-9 w-9 shrink-0 items-center justify-center text-[22px] leading-none text-ink transition-colors duration-150 hover:text-red"
              >
                ×
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6">
              {lineas.length === 0 ? (
                <EstadoVacioConsulta alCerrar={cerrar} />
              ) : (
                <>
                  <ul className="flex flex-col gap-5">
                    {lineas.map(({ producto, cantidad }) => {
                      const Icono = CATEGORIA_ICONOS[producto.categoria];
                      const conFoto = tieneFotoReal(producto);
                      return (
                        <li
                          key={producto.slug}
                          className="flex gap-3 border-b border-line pb-5 last:border-b-0 last:pb-0"
                        >
                          <span className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden border border-line bg-art">
                            {conFoto ? (
                              <Image
                                src={producto.imagenes[0]}
                                alt={producto.nombre}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            ) : (
                              <Icono
                                className="h-6 w-6 text-muted"
                                role="img"
                                aria-hidden={false}
                                aria-label={`Foto pendiente: ${producto.nombre}`}
                              />
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <DataLabel className="block text-muted">
                                  {producto.marca}
                                </DataLabel>
                                <p className="font-sans text-[14px] font-semibold leading-snug text-ink">
                                  {producto.nombre}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => quitar(producto.slug)}
                                aria-label={`Quitar ${producto.nombre} de mi consulta`}
                                className="flex h-8 w-8 shrink-0 items-center justify-center text-[18px] leading-none text-muted transition-colors duration-150 hover:text-red"
                              >
                                <span aria-hidden="true">×</span>
                              </button>
                            </div>

                            <p
                              className={`mt-1 font-mono text-[13px] tracking-[0.02em] ${
                                producto.precio !== undefined ? "text-ink" : "text-muted"
                              }`}
                            >
                              {producto.precio !== undefined
                                ? formatearPrecio(producto.precio)
                                : "Consultar precio"}
                            </p>

                            <div className="mt-3">
                              <SelectorCantidad
                                compacto
                                minimo={0}
                                cantidad={cantidad}
                                etiqueta={producto.nombre}
                                onCambiar={(n) => cambiarCantidad(producto.slug, n)}
                              />
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-5 border-t border-line pt-4">
                    <Button variant="terciaria" size="sm" onClick={vaciar}>
                      Vaciar la lista
                    </Button>
                  </div>
                </>
              )}
            </div>

            {/*
              "Continuar" va fijo al pie y fuera del área con scroll: con la
              lista llena había que scrollear hasta el fondo del panel para
              encontrar cómo seguir. El formulario ya no vive acá — está en
              /consulta, a pantalla completa.
            */}
            {lineas.length > 0 && (
              <div className="border-t border-line p-5">
                <Button
                  href="/consulta"
                  onClick={cerrar}
                  className="w-full"
                  size="lg"
                >
                  Continuar
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function EstadoVacioConsulta({ alCerrar }: { alCerrar: () => void }) {
  return (
    <div className="flex flex-col items-start py-6">
      <DataLabel className="block text-muted">Todavía no agregaste nada</DataLabel>
      <h3 className="type-h3 mt-3 text-ink">Armá tu consulta</h3>
      <p className="mt-3 text-[14px] text-muted">
        Agregá los productos que te interesan y mandalos todos juntos en un solo
        mensaje de WhatsApp. No hace falta pagar nada acá: el precio y la
        disponibilidad los arreglás directamente con el local.
      </p>
      <div className="mt-6">
        <Button href="/catalogo" onClick={alCerrar}>
          Ver el catálogo
        </Button>
      </div>
    </div>
  );
}
