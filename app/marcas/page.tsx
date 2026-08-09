import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/Container";
import { MarcaWordmark } from "@/components/ui/MarcaWordmark";
import { DataLabel } from "@/components/ui/DataLabel";
import { EtiquetaOficial } from "@/components/ui/EtiquetaOficial";
import { MARCAS } from "@/lib/data/marcas";
import { getCategoria } from "@/lib/data/categorias";
import { construirHref } from "@/lib/catalogo/url";
import { esMarcaOficial, NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO, SITE_URL } from "@/lib/seo";

const TITULO = `Marcas · ${NOMBRE}`;
const DESCRIPCION = `Las marcas que tenemos en ${NOMBRE}: ${MARCAS.map((m) => m.nombre).join(", ")}. Elegí una para ver sus modelos.`;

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
    url: `${SITE_URL}/marcas`,
  },
};

const SIN_PARAMS = new URLSearchParams();

export default function MarcasPage() {
  return (
    <main>
      <PageHeader
        eyebrow="Marcas"
        title="Trabajamos con"
        bajada="Estas son las marcas que tenemos en el local. Elegí una para ver sus modelos en el catálogo."
      />

      <Container className="py-14 sm:py-20">
        <p className="mb-8 max-w-xl text-muted">
          La etiqueta &quot;Oficial&quot; indica que tenemos garantía directa del
          fabricante, no solo la del local.
        </p>

        <ul className="grid grid-cols-1 gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {MARCAS.map((marca) => {
            const nombresCategorias = marca.categorias
              .map((id) => getCategoria(id)?.nombre)
              .filter((n): n is string => Boolean(n));

            return (
              <li key={marca.slug} className="bg-bg">
                <Link
                  href={construirHref("/catalogo", SIN_PARAMS, { marca: [marca.nombre] })}
                  className="group flex h-full flex-col justify-between gap-6 p-6 transition-colors duration-150 hover:bg-surface sm:p-8"
                >
                  <div>
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <MarcaWordmark
                        nombre={marca.nombre}
                        className="text-[26px] sm:text-[30px]"
                      />
                      {esMarcaOficial(marca.nombre) && <EtiquetaOficial />}
                    </span>
                    <DataLabel className="mt-2 block text-muted">
                      {marca.cantidad} modelo{marca.cantidad === 1 ? "" : "s"}
                    </DataLabel>
                  </div>
                  <DataLabel className="text-muted">
                    {nombresCategorias.join(" · ")}
                  </DataLabel>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </main>
  );
}
