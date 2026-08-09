import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { DataLabel } from "@/components/ui/DataLabel";

/**
 * Entrada a la guía de compra desde la home. Va entre las categorías y los
 * destacados: quien todavía no sabe qué instrumento le sirve no necesita
 * ver el catálogo entero, necesita que le pregunten.
 */
export function GuiaCTA() {
  return (
    <section className="border-b border-line bg-surface">
      <Container className="flex flex-col items-center py-14 text-center sm:py-16">
        <Reveal className="flex flex-col items-center">
          <DataLabel className="text-red">Guía de compra</DataLabel>
          <h2 className="type-h2 mt-3 max-w-md text-ink">¿No sabés cuál elegir?</h2>
          <p className="mt-4 max-w-md text-muted">
            Contestá tres preguntas cortas — qué querés tocar, tu experiencia y para
            qué lo vas a usar — y te recomendamos modelos concretos del catálogo.
          </p>
          <Button href="/guia" size="lg" className="mt-7">
            Hacer la guía
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
