import type { Metadata } from "next";
import type { ParamsEntrada } from "@/lib/catalogo/url";
import { getCategoria } from "@/lib/data/categorias";
import {
  contarDiferencias,
  filasComparacion,
  MAX_COMPARAR,
  MIN_COMPARAR,
  parseComparar,
  parseSoloDiferencias,
  type DescartesComparar,
} from "@/lib/comparar/comparar";
import { NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { TablaComparacion } from "@/components/comparar/TablaComparacion";
import { SoloDiferenciasToggle } from "@/components/comparar/SoloDiferenciasToggle";
import { CompartirComparacion } from "@/components/comparar/CompartirComparacion";
import { SincronizarSeleccion } from "@/components/comparar/SincronizarSeleccion";

type SearchParamsProp = Promise<ParamsEntrada>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsProp;
}): Promise<Metadata> {
  const { productos } = parseComparar(await searchParams);

  const title =
    productos.length >= MIN_COMPARAR
      ? `${productos.map((p) => p.nombre).join(" vs ")} · ${NOMBRE}`
      : `Comparar productos · ${NOMBRE}`;

  const description =
    productos.length >= MIN_COMPARAR
      ? `Comparación lado a lado de ${productos.map((p) => p.nombre).join(", ")}. Especificaciones, estado y consulta por WhatsApp en ${NOMBRE}.`
      : `Elegí hasta ${MAX_COMPARAR} modelos de una misma categoría y compará sus especificaciones lado a lado.`;

  return {
    title,
    description,
    // Mantiene el noindex de la demo (ver lib/seo.ts para el motivo).
    robots: ROBOTS_DEMO,
    openGraph: { title, description },
  };
}

/** Explica en una frase qué se ignoró del enlace, para que nadie quede
    pensando que la comparación que le mandaron llegó incompleta por error. */
function textoDescartes(descartes: DescartesComparar): string | null {
  const motivos: string[] = [];
  if (descartes.inexistentes.length > 0) {
    motivos.push(
      descartes.inexistentes.length === 1
        ? "uno ya no está en el catálogo"
        : `${descartes.inexistentes.length} ya no están en el catálogo`,
    );
  }
  if (descartes.otraCategoria.length > 0) {
    motivos.push(
      descartes.otraCategoria.length === 1
        ? "uno es de otra categoría"
        : `${descartes.otraCategoria.length} son de otra categoría`,
    );
  }
  if (descartes.excedentes.length > 0) {
    motivos.push(`se comparan hasta ${MAX_COMPARAR} a la vez`);
  }
  if (motivos.length === 0) return null;

  return `Del enlace quedaron afuera algunos productos: ${motivos.join(" y ")}.`;
}

export default async function CompararPage({
  searchParams,
}: {
  searchParams: SearchParamsProp;
}) {
  const sp = await searchParams;
  const { productos, categoria, descartes } = parseComparar(sp);
  const soloDiferencias = parseSoloDiferencias(sp);

  if (productos.length < MIN_COMPARAR) {
    return <SinComparacion productos={productos.length} descartes={descartes} />;
  }

  const nombreCategoria = categoria ? getCategoria(categoria)?.nombre : undefined;
  const filas = filasComparacion(productos);
  const cantidadDiferencias = contarDiferencias(filas);
  const filasVisibles = soloDiferencias ? filas.filter((f) => !f.iguales) : filas;

  const aviso = textoDescartes(descartes);
  const titulo = `Comparación: ${productos.map((p) => p.nombre).join(" vs ")}`;
  const slugs = productos.map((p) => p.slug);

  return (
    <main>
      <SincronizarSeleccion slugs={slugs} />

      <Container className="pt-8 sm:pt-12">
        <Button
          variant="terciaria"
          size="sm"
          href={categoria ? `/catalogo?cat=${categoria}` : "/catalogo"}
        >
          ← Volver al catálogo
        </Button>

        <h1 className="type-h1 mt-5 text-ink">Comparar</h1>
        <DataLabel className="mt-4 block text-muted">
          {productos.length} modelos
          {nombreCategoria ? ` · ${nombreCategoria}` : ""} ·{" "}
          {cantidadDiferencias === 0
            ? "sin diferencias"
            : `${cantidadDiferencias} ${cantidadDiferencias === 1 ? "fila" : "filas"} con diferencias`}
        </DataLabel>

        {aviso && (
          <p className="mt-5 border-l-2 border-red bg-surface px-4 py-3 text-muted">
            {aviso}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-4 border-y border-line py-4 sm:flex-row sm:items-center sm:justify-between">
          <SoloDiferenciasToggle slugs={slugs} activo={soloDiferencias} />
          <CompartirComparacion titulo={titulo} />
        </div>

        {filasVisibles.length === 0 && (
          <p className="mt-6 text-muted">
            Estos modelos coinciden en todo lo que tenemos cargado. Apagá el
            interruptor para ver la tabla completa.
          </p>
        )}
      </Container>

      <Container className="pb-16 pt-6 sm:pb-20">
        <TablaComparacion
          productos={productos}
          filas={filasVisibles}
          etiqueta={titulo}
        />
      </Container>
    </main>
  );
}

/** Menos de 2 productos válidos: no hay nada que comparar. Explica el
    motivo concreto en vez de mostrar una tabla de una sola columna. */
function SinComparacion({
  productos,
  descartes,
}: {
  productos: number;
  descartes: DescartesComparar;
}) {
  const pidieronAlgo =
    productos > 0 ||
    descartes.inexistentes.length > 0 ||
    descartes.otraCategoria.length > 0;

  const explicacion = !pidieronAlgo
    ? `Elegí entre 2 y ${MAX_COMPARAR} modelos de una misma categoría desde el catálogo y volvé acá.`
    : productos === 1
      ? "Quedó un solo producto de este enlace, y para comparar hacen falta al menos dos."
      : "Los productos de este enlace ya no están en el catálogo.";

  return (
    <main>
      <Container className="py-16 sm:py-24">
        <div className="max-w-xl">
          <DataLabel className="block text-muted">Comparador</DataLabel>
          <h1 className="type-h1 mt-3 text-ink">No hay nada que comparar</h1>
          <p className="mt-5 text-muted">{explicacion}</p>
          <div className="mt-8">
            <Button href="/catalogo">Ir al catálogo</Button>
          </div>
        </div>
      </Container>
    </main>
  );
}
