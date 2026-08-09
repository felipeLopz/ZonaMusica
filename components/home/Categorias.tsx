import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { CATEGORIA_ICONOS } from "@/components/ui/Icons";
import { CATEGORIAS } from "@/lib/data/categorias";

export function Categorias() {
  return (
    <section id="categorias" className="scroll-mt-16 border-b border-line">
      <Container className="py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Catálogo"
            title="¿Qué estás buscando?"
          />
        </Reveal>

        {/* Grilla separada por líneas de 1px: fondo --line, celdas --bg */}
        <Reveal>
          {/* 6 categorías: 2 columnas en mobile, 3 en desktop */}
          <ul className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3">
            {CATEGORIAS.map((cat) => {
              const Icono = CATEGORIA_ICONOS[cat.id];
              return (
                <li key={cat.id} className="bg-bg">
                  <Link
                    href={`/catalogo?cat=${cat.id}`}
                    className="group flex h-full flex-col gap-6 p-6 transition-colors duration-150 hover:bg-surface sm:p-8"
                  >
                    <Icono className="h-8 w-8 text-ink transition-colors duration-150 group-hover:text-red" />
                    <span>
                      <span className="block font-sans text-[15px] font-semibold text-ink">
                        {cat.nombre}
                      </span>
                      <span className="type-data mt-2 block text-muted">
                        {cat.cantidadModelos} modelos
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
