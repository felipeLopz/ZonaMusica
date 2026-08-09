import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { DataLabel } from "@/components/ui/DataLabel";
import { ViniloRayado } from "@/components/ui/ViniloRayado";
import { NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Página no encontrada · ${NOMBRE}`,
  robots: ROBOTS_DEMO,
};

export default function NotFound() {
  return (
    <main>
      <Container className="flex flex-col items-center py-20 text-center sm:py-28">
        <ViniloRayado className="h-40 w-40 sm:h-48 sm:w-48" />

        <DataLabel className="mt-10 block text-red">Surco rayado</DataLabel>
        <h1 className="type-h1 mt-4 max-w-[16ch] text-ink">
          Esta página se saltea como un disco rayado
        </h1>
        <p className="mt-6 max-w-[52ch] text-muted">
          La dirección que buscabas no existe o cambió de lugar. Probá desde el catálogo:
          seguro lo que buscabas está a un par de clics.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button href="/catalogo">Ver catálogo</Button>
          <Button variant="secundaria" href="/">
            Volver al inicio
          </Button>
        </div>
      </Container>
    </main>
  );
}
