"use client";

import { useRef } from "react";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { useEntradaEnViewport } from "@/lib/ui/useEntradaEnViewport";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  /** Enlace "Ver todo" a la derecha (rutas del catálogo, Fase 2) */
  verTodoHref?: string;
  /** Para usar sobre el bloque invertido de Financiación */
  inverted?: boolean;
};

export function SectionHeading({
  eyebrow,
  title,
  verTodoHref,
  inverted = false,
}: SectionHeadingProps) {
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const entro = useEntradaEnViewport(tituloRef);

  return (
    <div className="mb-10 flex items-end justify-between gap-6">
      <div>
        <DataLabel className="mb-3 block text-red">{eyebrow}</DataLabel>
        <h2
          ref={tituloRef}
          className={`type-h2 relative inline-block ${inverted ? "text-inv-ink" : "text-ink"}`}
        >
          {title}
          {/*
            El subrayado que se dibuja: una línea de 2px que crece de
            izquierda a derecha cuando el título entra en pantalla, una sola
            vez (el observador compartido da de baja al elemento al entrar).

            scaleX sobre un span y no un cambio de width: transform no
            dispara layout, y width sí lo haría en cada frame.

            En el bloque invertido va con --red-inv, que es el rojo que sí
            contrasta contra ese fondo (ver la sección TOKENS).
          */}
          <span
            aria-hidden="true"
            data-entro={entro ? "" : undefined}
            className={`subrayado-titulo ${inverted ? "bg-red-inv" : "bg-red"}`}
          />
        </h2>
      </div>
      {verTodoHref && (
        <Button variant="terciaria" size="sm" href={verTodoHref} className="shrink-0">
          Ver todo →
        </Button>
      )}
    </div>
  );
}
