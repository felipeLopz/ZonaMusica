import { CategoriaFiltro } from "@/components/catalogo/CategoriaFiltro";
import { MarcaFiltro } from "@/components/catalogo/MarcaFiltro";
import { PrecioFiltro } from "@/components/catalogo/PrecioFiltro";
import { EstadoFiltro } from "@/components/catalogo/EstadoFiltro";
import type { FiltrosCatalogo, MarcaFacet } from "@/lib/catalogo/filtros";

/**
 * Un solo árbol de grupos de filtro, reutilizado tal cual en la barra
 * lateral de desktop y en el panel deslizante de mobile. idPrefix evita que
 * los dos montajes simultáneos (desktop oculto en mobile con CSS, panel
 * oculto en desktop) choquen ids de <label htmlFor>.
 */
export function FiltrosContenido({
  filtros,
  marcas,
  searchParams,
  idPrefix,
  conPrecios,
}: {
  filtros: FiltrosCatalogo;
  marcas: MarcaFacet[];
  searchParams: URLSearchParams;
  idPrefix: string;
  /** Derivado de los datos (hayPrecios): sin productos con precio, el
      grupo de precio no se renderiza. */
  conPrecios: boolean;
}) {
  return (
    <div className="flex flex-col divide-y divide-line">
      <div className="pb-8">
        <CategoriaFiltro catActiva={filtros.cat} searchParams={searchParams} />
      </div>
      <div className="py-8">
        <MarcaFiltro marcas={marcas} seleccionadas={filtros.marca} idPrefix={idPrefix} />
      </div>
      {conPrecios && (
        <div className="py-8">
          <PrecioFiltro
            minInicial={filtros.min}
            maxInicial={filtros.max}
            idPrefix={idPrefix}
          />
        </div>
      )}
      <div className="pt-8">
        <EstadoFiltro seleccionados={filtros.estado} idPrefix={idPrefix} />
      </div>
    </div>
  );
}
