import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { MarcaWordmark } from "@/components/ui/MarcaWordmark";
import { DataLabel } from "@/components/ui/DataLabel";
import { EtiquetaOficial } from "@/components/ui/EtiquetaOficial";
import { MARCAS } from "@/lib/data/marcas";
import { construirHref } from "@/lib/catalogo/url";
import { esMarcaOficial } from "@/lib/config";

const SIN_PARAMS = new URLSearchParams();

/**
 * "Trabajamos con" y no "Nuestras marcas": el comercio vende estas marcas,
 * no le pertenecen — es más honesto.
 *
 * Misma grilla de celdas separadas por líneas de 1px que Categorias, para
 * que se lean como parte del mismo sistema.
 */
export function Marcas() {
  return (
    <section id="marcas" className="scroll-mt-16 border-b border-line">
      <Container className="py-16 sm:py-20">
        <Reveal>
          <DataLabel className="mb-3 block text-red">Marcas</DataLabel>
          <h2 className="type-h2 text-ink">Trabajamos con</h2>
          <p className="mt-4 max-w-xl text-muted">
            La etiqueta &quot;Oficial&quot; indica que tenemos garantía directa del
            fabricante, no solo la del local.
          </p>
        </Reveal>

        <Reveal className="mt-10">
          <ul className="grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-3 md:grid-cols-5">
            {MARCAS.map((marca) => (
              <li key={marca.slug} className="bg-bg">
                <Link
                  href={construirHref("/catalogo", SIN_PARAMS, { marca: [marca.nombre] })}
                  className="group flex h-full flex-col justify-center gap-2 p-6 transition-colors duration-150 hover:bg-surface sm:p-8"
                >
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <MarcaWordmark nombre={marca.nombre} className="text-[19px] sm:text-[22px]" />
                    {esMarcaOficial(marca.nombre) && <EtiquetaOficial />}
                  </span>
                  <DataLabel className="text-muted">
                    {marca.cantidad} modelo{marca.cantidad === 1 ? "" : "s"}
                  </DataLabel>
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
