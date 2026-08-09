import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { CUOTAS, waLink } from "@/lib/config";
import { MSJ_CUOTAS } from "@/lib/mensajes";

/**
 * Bloque de contraste: usa --inv / --inv-ink, que invierten al revés que el
 * tema (oscuro en Lado A, claro en Lado B) para sostener el mismo ritmo
 * visual de la página en ambos.
 *
 * Las cuotas sin interés son el gancho comercial principal del comercio:
 * esta sección reemplaza a la de Service (parqueada, ver NOTAS.md).
 */
export function Financiacion() {
  return (
    <section id="financiacion" className="scroll-mt-16 bg-inv">
      <Container className="grid items-center gap-10 py-16 sm:py-20 lg:grid-cols-2">
        <Reveal>
          {/* Número gigante como pieza gráfica, en el lugar de la imagen */}
          <div className="flex aspect-4/3 flex-col items-center justify-center border border-inv-ink/20">
            <span className="font-display text-[120px] leading-none text-red-inv sm:text-[150px]">
              {CUOTAS}
            </span>
            <span className="type-data mt-2 text-inv-ink/75">
              cuotas sin interés
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          {/* text-red-inv, no text-red: acá el fondo es --inv (ver globals.css) */}
          <DataLabel className="mb-4 block text-red-inv">
            Financiación
          </DataLabel>
          <h2 className="type-h2 text-inv-ink">{CUOTAS} cuotas sin interés</h2>
          <p className="mt-5 max-w-[48ch] text-[15px] text-inv-ink/75">
            Llevate tu instrumento en {CUOTAS} cuotas sin interés con tarjetas
            bancarizadas. Si querés saber cómo queda en cuotas lo que estás
            mirando, consultanos por WhatsApp antes de venir al local.
          </p>
          <div className="mt-8">
            <Button href={waLink(MSJ_CUOTAS)} external>
              Consultar por WhatsApp
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
