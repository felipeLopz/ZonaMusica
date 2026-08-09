import type { Metadata } from "next";
import { PRODUCTOS } from "@/lib/data/productos";
import { CATEGORIAS } from "@/lib/data/categorias";
import {
  CATALOGO_CON_PRECIOS,
  contarFiltrosActivos,
  filtrarProductos,
  filtrosAParams,
  marcasDisponibles,
  ordenarProductos,
  paginar,
  parseFiltros,
} from "@/lib/catalogo/filtros";
import type { ParamsEntrada } from "@/lib/catalogo/url";
import { Container } from "@/components/ui/Container";
import { CatalogoHeader } from "@/components/catalogo/CatalogoHeader";
import { FiltrosSidebar } from "@/components/catalogo/FiltrosSidebar";
import { FiltrosMobile } from "@/components/catalogo/FiltrosMobile";
import { FiltrosContenido } from "@/components/catalogo/FiltrosContenido";
import { GrillaProductos } from "@/components/catalogo/GrillaProductos";
import { Paginacion } from "@/components/catalogo/Paginacion";
import { EstadoVacio } from "@/components/catalogo/EstadoVacio";
import { SugerenciaComparar } from "@/components/comparar/SugerenciaComparar";
import { MIN_COMPARAR } from "@/lib/comparar/comparar";
import { NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO } from "@/lib/seo";

type SearchParamsProp = Promise<ParamsEntrada>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsProp;
}): Promise<Metadata> {
  const filtros = parseFiltros(await searchParams);
  const categoria = filtros.cat
    ? CATEGORIAS.find((c) => c.id === filtros.cat)
    : undefined;

  const title = categoria ? `${categoria.nombre} · ${NOMBRE}` : `Catálogo · ${NOMBRE}`;
  const description = categoria
    ? `${categoria.descripcionCorta}. Mirá el catálogo de ${categoria.nombre.toLowerCase()} de ${NOMBRE} y consultá por WhatsApp.`
    : `Guitarras, bajos, baterías, teclados, efectos y audio. Catálogo completo de ${NOMBRE}, consultá por WhatsApp.`;

  return {
    title,
    description,
    // Mantiene el noindex de la demo (ver lib/seo.ts para el motivo).
    robots: ROBOTS_DEMO,
    openGraph: { title, description },
  };
}

export default async function CatalogoPage({
  searchParams,
}: {
  searchParams: SearchParamsProp;
}) {
  const filtros = parseFiltros(await searchParams);
  const paramsCanonicos = filtrosAParams(filtros);

  const filtrados = filtrarProductos(PRODUCTOS, filtros);
  const ordenados = ordenarProductos(filtrados, filtros.orden);
  const { items, pagina, totalPaginas, total } = paginar(ordenados, filtros.pagina);
  const marcas = marcasDisponibles(PRODUCTOS, filtros.cat);
  const cantidadFiltrosActivos = contarFiltrosActivos(filtros);

  return (
    <main>
      <Container className="py-10 sm:py-14">
        <CatalogoHeader
          filtros={filtros}
          total={total}
          searchParams={paramsCanonicos}
          conPrecios={CATALOGO_CON_PRECIOS}
        />

        <div className="flex gap-10 xl:gap-14">
          <FiltrosSidebar
            filtros={filtros}
            marcas={marcas}
            searchParams={paramsCanonicos}
            conPrecios={CATALOGO_CON_PRECIOS}
          />

          <div className="min-w-0 flex-1 pb-28 lg:pb-0">
            {/* Solo tiene sentido con una categoría elegida: el comparador
                trabaja dentro de una sola. */}
            {filtros.cat && total >= MIN_COMPARAR && <SugerenciaComparar />}

            {items.length > 0 ? (
              <>
                {/*
                  El título de la grilla existe solo para los lectores de
                  pantalla. Sin él, el catálogo saltaba de su <h1> a los <h3>
                  de las tarjetas: en el resto del sitio las tarjetas cuelgan
                  de un <h2> de sección ("Destacados", "Relacionados"), y acá
                  no había ninguno porque el encabezado ya lo dice todo
                  visualmente. Es el único salto de nivel que tenía el sitio.
                */}
                <h2 className="sr-only">Productos</h2>
                <GrillaProductos
                  productos={items}
                  claveTransicion={paramsCanonicos.toString()}
                />
                <Paginacion
                  pagina={pagina}
                  totalPaginas={totalPaginas}
                  searchParams={paramsCanonicos}
                />
              </>
            ) : (
              <EstadoVacio filtros={filtros} />
            )}
          </div>
        </div>
      </Container>

      <FiltrosMobile cantidadActivos={cantidadFiltrosActivos} totalResultados={total}>
        <FiltrosContenido
          filtros={filtros}
          marcas={marcas}
          searchParams={paramsCanonicos}
          idPrefix="mobile"
          conPrecios={CATALOGO_CON_PRECIOS}
        />
      </FiltrosMobile>
    </main>
  );
}
