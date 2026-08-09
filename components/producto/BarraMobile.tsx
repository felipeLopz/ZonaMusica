"use client";

import { useEffect, useRef, useState } from "react";
import { IconWhatsApp } from "@/components/ui/Icons";
import { Button } from "@/components/ui/Button";
import { formatearPrecio } from "@/lib/formato";
import { linkWhatsAppProducto } from "@/lib/mensajes";
import type { Producto } from "@/lib/types";

/**
 * Barra fija de mobile con el precio y el CTA siempre a mano.
 *
 * Se esconde cuando el footer entra en pantalla, para no taparlo. Observa
 * el <footer> del layout y no un sentinel al final del <main>: el footer
 * mide más que el viewport en mobile, así que un sentinel puesto antes ya
 * habría salido de pantalla por arriba justo cuando hace falta ocultarla.
 */
export function BarraMobile({ producto }: { producto: Producto }) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const objetivo = document.querySelector("footer") ?? sentinelRef.current;
    if (!objetivo) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry.isIntersecting),
      { rootMargin: "0px 0px -60px 0px" },
    );
    observer.observe(objetivo);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Respaldo por si el layout dejara de tener <footer> */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px" />
      <div
        // Se apoya sobre la barra del comparador cuando está: --barra-comparar-h
        // vale 0px mientras no hay selección (ver BarraComparar).
        style={{ bottom: "var(--barra-comparar-h, 0px)" }}
        className={`fixed inset-x-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-bg px-4 py-3 transition-opacity duration-200 lg:hidden ${
          visible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        {producto.precio !== undefined ? (
          <p className="font-mono text-[15px] tracking-[0.02em] text-ink">
            {formatearPrecio(producto.precio)}
          </p>
        ) : (
          <p className="font-mono text-[15px] tracking-[0.02em] text-muted">
            Consultar precio
          </p>
        )}
        <Button
          size="sm"
          href={linkWhatsAppProducto(producto)}
          external
          icon={<IconWhatsApp className="h-4 w-4" />}
        >
          Consultar
        </Button>
      </div>
    </>
  );
}
