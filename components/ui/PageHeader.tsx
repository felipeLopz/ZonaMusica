import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";

/** Encabezado común de las páginas institucionales: eyebrow rojo en mono,
    h1 en Alfa Slab y bajada opcional. */
export function PageHeader({
  eyebrow,
  title,
  bajada,
}: {
  eyebrow: string;
  title: string;
  bajada?: string;
}) {
  return (
    <section className="border-b border-line">
      <Container className="py-14 sm:py-20">
        <DataLabel className="mb-5 block text-red">{eyebrow}</DataLabel>
        <h1 className="type-h1 max-w-[18ch] text-ink">{title}</h1>
        {bajada && <p className="mt-6 max-w-[56ch] text-muted">{bajada}</p>}
      </Container>
    </section>
  );
}
