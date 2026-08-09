"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { IconFiltros } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { useFocoAtrapado } from "@/lib/ui/useFocoAtrapado";

export function FiltrosMobile({
  children,
  cantidadActivos,
  totalResultados,
}: {
  children: ReactNode;
  cantidadActivos: number;
  totalResultados: number;
}) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const reduce = useReducedMotion();

  const cerrar = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useFocoAtrapado(panelRef, open, cerrar);

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        onClick={() => setOpen(true)}
        // Sube por encima de la barra del comparador cuando hay selección
        style={{ bottom: "calc(1.25rem + var(--barra-comparar-h, 0px))" }}
        className="fixed left-1/2 z-40 flex h-12 -translate-x-1/2 items-center gap-2 bg-ink px-6 text-[13px] font-semibold uppercase tracking-[0.08em] text-bg shadow-lg lg:hidden"
      >
        <IconFiltros className="h-4 w-4" />
        Filtros
        {cantidadActivos > 0 && (
          <span className="type-data flex h-5 min-w-5 items-center justify-center rounded-full bg-red-solid px-1 text-red-ink">
            {cantidadActivos}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              aria-hidden="true"
              onClick={cerrar}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-ink/40 lg:hidden"
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Filtros"
              initial={{ y: reduce ? 0 : "100%" }}
              animate={{ y: 0 }}
              exit={{ y: reduce ? 0 : "100%" }}
              transition={{ duration: 0.3, ease: [0.22, 0.6, 0.3, 1] }}
              className="fixed inset-x-0 bottom-0 z-[60] flex max-h-[85vh] flex-col bg-bg lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-line px-5 py-4">
                <h2 className="type-h3 text-ink">Filtros</h2>
                <button
                  type="button"
                  onClick={cerrar}
                  aria-label="Cerrar filtros"
                  className="flex h-9 w-9 items-center justify-center text-[22px] leading-none text-ink"
                >
                  ×
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>

              <div className="border-t border-line p-4">
                <Button onClick={cerrar} className="w-full">
                  Ver {totalResultados} resultado{totalResultados === 1 ? "" : "s"}
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
