import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { MapaLocal } from "@/components/ui/MapaLocal";
import { IconWhatsApp, IconInstagram, IconPin } from "@/components/ui/Icons";
import {
  CIUDAD,
  CUOTAS,
  DIRECCION,
  horariosLegibles,
  INSTAGRAM,
  INSTAGRAM_USUARIO,
  NOMBRE,
  waLink,
} from "@/lib/config";
import { MSJ_GENERAL } from "@/lib/mensajes";
import { ROBOTS_DEMO, SITE_URL } from "@/lib/seo";

const TITULO = `Contacto y cómo llegar · ${NOMBRE}`;
const DESCRIPCION = `Dirección, horarios y contacto de ${NOMBRE}: ${DIRECCION}, ${CIUDAD}. Escribinos por WhatsApp.`;

export const metadata: Metadata = {
  title: TITULO,
  description: DESCRIPCION,
  robots: ROBOTS_DEMO,
  openGraph: {
    title: TITULO,
    description: DESCRIPCION,
    type: "website",
    locale: "es_AR",
    siteName: NOMBRE,
    url: `${SITE_URL}/contacto`,
  },
};

export default function ContactoPage() {
  const horarios = horariosLegibles();

  return (
    <main>
      <PageHeader
        eyebrow="Contacto"
        title="Dónde estamos y cómo escribirnos"
        bajada="El cierre lo hacemos por WhatsApp: escribinos y coordinamos todo por ahí."
      />

      <section className="border-b border-line">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:gap-14">
          <div>
            <SectionHeading eyebrow="El local" title="Datos y horarios" />

            <dl className="border-t border-line">
              <div className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <dt>
                  <DataLabel className="text-muted">Dirección</DataLabel>
                </dt>
                <dd className="text-right font-mono text-[13px] tracking-[0.02em] text-ink">
                  {DIRECCION}, {CIUDAD}
                </dd>
              </div>

              {/* Derivados de HORARIOS en lib/config.ts: fuente única */}
              {horarios.map((h) => (
                <div
                  key={h.dias}
                  className="flex items-baseline justify-between gap-6 border-b border-line py-4"
                >
                  <dt>
                    <DataLabel className="text-muted">{h.dias}</DataLabel>
                  </dt>
                  <dd className="text-right font-mono text-[13px] tracking-[0.02em] text-ink">
                    {h.horas}
                  </dd>
                </div>
              ))}

              <div className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <dt>
                  <DataLabel className="text-muted">Instagram</DataLabel>
                </dt>
                <dd className="text-right font-mono text-[13px] tracking-[0.02em] text-ink">
                  <a
                    href={INSTAGRAM}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors duration-150 hover:text-red"
                  >
                    @{INSTAGRAM_USUARIO}
                  </a>
                </dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-4">
              <Button
                href={waLink(MSJ_GENERAL)}
                external
                icon={<IconWhatsApp className="h-4 w-4" />}
              >
                Escribir por WhatsApp
              </Button>
              <Button
                variant="secundaria"
                href={INSTAGRAM}
                external
                icon={<IconInstagram className="h-4 w-4" />}
              >
                Instagram
              </Button>
            </div>
          </div>

          <div className="lg:pt-2">
            <MapaLocal />
          </div>
        </Container>
      </section>

      <section>
        <Container className="py-16 sm:py-20">
          <SectionHeading eyebrow="Cómo llegar" title="Llegar al local" />
          <div className="grid gap-px border border-line bg-line sm:grid-cols-2">
            <div className="flex flex-col gap-4 bg-bg p-6 sm:p-8">
              <IconPin className="h-7 w-7 text-red" />
              <div>
                <h3 className="font-sans text-[16px] font-semibold text-ink">
                  Dónde estamos
                </h3>
                <p className="mt-2 text-[14px] text-muted">
                  El local está en {DIRECCION}, en pleno centro de la {CIUDAD}.
                  Cualquier duda para llegar, escribinos por WhatsApp y te
                  orientamos.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 bg-bg p-6 sm:p-8">
              <IconPin className="h-7 w-7 text-red" />
              <div>
                <h3 className="font-sans text-[16px] font-semibold text-ink">
                  Antes de venir
                </h3>
                <p className="mt-2 text-[14px] text-muted">
                  Consultanos por WhatsApp el producto que te interesa y cómo
                  queda en {CUOTAS} cuotas sin interés con tarjetas
                  bancarizadas: llegás al local con todo resuelto.
                </p>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
