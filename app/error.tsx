"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { DataLabel } from "@/components/ui/DataLabel";
import { IconWhatsApp } from "@/components/ui/Icons";
import { waLink } from "@/lib/config";
import { MSJ_GENERAL } from "@/lib/mensajes";

/** Cable desconectado: la imagen del error. Un plug y un jack separados. */
function CableDesconectado({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 100" aria-hidden="true" className={className}>
      {/* cable izquierdo, con la ficha */}
      <path
        d="M4 50 C 40 50, 45 50, 62 50"
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="62" y="42" width="16" height="16" rx="2" fill="var(--ink)" />
      <rect x="78" y="46" width="10" height="8" rx="1.5" fill="var(--muted)" />

      {/* chispa del contacto que no está */}
      <path
        d="M96 38 L100 48 L94 50 L98 60"
        fill="none"
        stroke="var(--red)"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* cable derecho, con el jack */}
      <rect x="112" y="46" width="10" height="8" rx="1.5" fill="var(--muted)" />
      <rect x="122" y="42" width="16" height="16" rx="2" fill="var(--ink)" />
      <path
        d="M138 50 C 155 50, 160 50, 196 50"
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // En producción esto iría a un servicio de monitoreo.
    console.error(error);
  }, [error]);

  return (
    <main>
      <Container className="flex flex-col items-center py-20 text-center sm:py-28">
        <CableDesconectado className="h-24 w-48 sm:h-28 sm:w-56" />

        <DataLabel className="mt-10 block text-red">Se cortó el sonido</DataLabel>
        <h1 className="type-h1 mt-4 max-w-[18ch] text-ink">
          Algo se desconectó de nuestro lado
        </h1>
        <p className="mt-6 max-w-[52ch] text-muted">
          No es culpa tuya y no perdiste nada. Probá de nuevo: casi siempre alcanza. Si
          sigue pasando, escribinos por WhatsApp y lo vemos.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button onClick={reset}>Reintentar</Button>
          <Button
            variant="secundaria"
            href={waLink(MSJ_GENERAL)}
            external
            icon={<IconWhatsApp className="h-4 w-4" />}
          >
            Avisarnos
          </Button>
        </div>
      </Container>
    </main>
  );
}
