import { FiltrosContenido } from "@/components/catalogo/FiltrosContenido";
import type { FiltrosCatalogo, MarcaFacet } from "@/lib/catalogo/filtros";

/** Barra lateral de desktop: sticky bajo el header, con scroll propio si
    la lista de filtros supera la altura visible. */
export function FiltrosSidebar({
  filtros,
  marcas,
  searchParams,
  conPrecios,
}: {
  filtros: FiltrosCatalogo;
  marcas: MarcaFacet[];
  searchParams: URLSearchParams;
  conPrecios: boolean;
}) {
  return (
    <aside className="hidden shrink-0 lg:block lg:w-[280px]">
      <div className="sticky top-16 max-h-[calc(100vh-4rem)] overflow-y-auto py-10 pr-6">
        <FiltrosContenido
          filtros={filtros}
          marcas={marcas}
          searchParams={searchParams}
          idPrefix="desktop"
          conPrecios={conPrecios}
        />
      </div>
    </aside>
  );
}
