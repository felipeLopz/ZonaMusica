"use client";

import { Button } from "@/components/ui/Button";
import { useAviso } from "@/components/ui/AvisoProvider";

/**
 * Compartir la comparación armada: es el caso de uso que justifica que los
 * slugs vivan en la URL. El vendedor arma la comparación y le manda el link
 * al cliente por WhatsApp.
 *
 * navigator.share solo en pantallas táctiles: en desktop existe pero abre el
 * panel de compartir del sistema operativo, que es peor que copiar el link.
 *
 * El resultado sale por el sistema de avisos del sitio y no por un texto al
 * lado del botón: copiar al portapapeles no deja ninguna huella en pantalla,
 * así que es exactamente el tipo de cosa que necesita confirmación.
 */
export function CompartirComparacion({ titulo }: { titulo: string }) {
  const { mostrar } = useAviso();

  async function compartir() {
    const url = window.location.href;

    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch {
        // Cancelado por el usuario o no permitido: se cae al portapapeles.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      mostrar("Enlace copiado");
    } catch {
      mostrar("No se pudo copiar el enlace");
    }
  }

  return (
    <Button variant="secundaria" size="sm" onClick={compartir}>
      Compartir comparación
    </Button>
  );
}
