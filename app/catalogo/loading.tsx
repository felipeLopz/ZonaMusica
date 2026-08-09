import { Container } from "@/components/ui/Container";

/**
 * Esqueleto del catálogo. La forma sigue a la del contenido real: el mismo
 * encabezado, la misma barra lateral de filtros en desktop y la misma grilla
 * de 2 / 3 columnas con la foto en 1:1.
 *
 * Si no coincidiera, el salto al llegar los productos se notaría más que si
 * no hubiera esqueleto.
 */
export default function CargandoCatalogo() {
  return (
    <main>
      <Container className="py-10 sm:py-14">
        {/* Encabezado: eyebrow, título y contador de resultados */}
        <div className="mb-10">
          <div className="esqueleto h-3 w-24" />
          <div className="esqueleto mt-4 h-9 w-56 sm:h-11 sm:w-72" />
          <div className="esqueleto mt-5 h-3 w-32" />
        </div>

        <div className="flex gap-10 xl:gap-14">
          {/* Filtros: solo desktop, igual que FiltrosSidebar */}
          <div className="hidden w-[15rem] shrink-0 flex-col gap-8 lg:flex">
            {[0, 1, 2].map((bloque) => (
              <div key={bloque}>
                <div className="esqueleto h-3 w-20" />
                <div className="mt-4 flex flex-col gap-3">
                  {[0, 1, 2, 3].map((fila) => (
                    <div key={fila} className="esqueleto h-4 w-full" />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="border border-line bg-surface">
                  {/* La foto va en 1:1, como en ProductCard */}
                  <div className="esqueleto aspect-square w-full" />
                  <div className="flex flex-col gap-2 p-4">
                    <div className="esqueleto h-2.5 w-16" />
                    <div className="esqueleto h-4 w-full" />
                    <div className="esqueleto h-3 w-24" />
                  </div>
                  {/* El pie de dos acciones */}
                  <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
                    <div className="flex justify-center p-3">
                      <div className="esqueleto h-3 w-16" />
                    </div>
                    <div className="flex justify-center p-3">
                      <div className="esqueleto h-3 w-16" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </main>
  );
}
