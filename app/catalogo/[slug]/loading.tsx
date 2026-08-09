import { Container } from "@/components/ui/Container";

/**
 * Esqueleto de la ficha. Copia la estructura real: galería cuadrada a la
 * izquierda y la columna de datos a la derecha, con el mismo orden —marca,
 * nombre, precio, estado, descripción, CTA y specs.
 */
export default function CargandoFicha() {
  return (
    <main>
      <Container className="py-8 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            {/* Imagen principal 1:1 */}
            <div className="esqueleto aspect-square w-full border border-line" />
            {/* Fila de miniaturas */}
            <div className="mt-3 flex gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="esqueleto h-16 w-16" />
              ))}
            </div>
          </div>

          <div>
            {/* Breadcrumb */}
            <div className="esqueleto h-3 w-48" />

            <div className="esqueleto mt-6 h-3 w-20" />
            <div className="esqueleto mt-3 h-10 w-4/5 sm:h-12" />

            {/* Precio */}
            <div className="esqueleto mt-6 h-6 w-40" />

            {/* Estado */}
            <div className="esqueleto mt-5 h-4 w-56" />

            {/* Descripción: dos párrafos */}
            <div className="mt-6 flex flex-col gap-3">
              <div className="esqueleto h-4 w-full" />
              <div className="esqueleto h-4 w-full" />
              <div className="esqueleto h-4 w-3/4" />
            </div>

            {/* CTA principal */}
            <div className="esqueleto mt-8 h-12 w-64" />
            <div className="esqueleto mt-4 h-11 w-52" />

            {/* Specs */}
            <div className="mt-10">
              <div className="esqueleto h-5 w-40" />
              <div className="mt-4 flex flex-col gap-3">
                {Array.from({ length: 6 }, (_, i) => (
                  <div key={i} className="esqueleto h-4 w-full" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
