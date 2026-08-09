import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DataLabel } from "@/components/ui/DataLabel";
import { Reveal } from "@/components/ui/Reveal";
import { MapaLocal } from "@/components/ui/MapaLocal";
import {
  CIUDAD,
  DIRECCION,
  horariosLegibles,
  INSTAGRAM,
  INSTAGRAM_USUARIO,
} from "@/lib/config";

export function Ubicacion() {
  const filas: Array<{ label: string; valor: ReactNode }> = [
    { label: "Dirección", valor: `${DIRECCION}, ${CIUDAD}` },
    ...horariosLegibles().map((h) => ({ label: h.dias, valor: h.horas })),
    {
      label: "Instagram",
      valor: (
        <a
          href={INSTAGRAM}
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors duration-150 hover:text-red"
        >
          @{INSTAGRAM_USUARIO}
        </a>
      ),
    },
  ];

  return (
    <section id="ubicacion" className="scroll-mt-16 border-b border-line">
      <Container className="py-16 sm:py-20">
        <Reveal>
          <SectionHeading eyebrow="El local" title="Vení a probarlo en persona" />
        </Reveal>

        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <dl>
              {filas.map((fila) => (
                <div
                  key={fila.label}
                  className="flex items-baseline justify-between gap-6 border-b border-line py-4"
                >
                  <dt>
                    <DataLabel className="text-muted">{fila.label}</DataLabel>
                  </dt>
                  <dd className="text-right font-mono text-[13px] tracking-[0.02em] text-ink">
                    {fila.valor}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.1}>
            <MapaLocal />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
