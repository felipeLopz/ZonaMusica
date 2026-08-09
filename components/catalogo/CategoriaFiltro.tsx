import Link from "next/link";
import { CATEGORIAS } from "@/lib/data/categorias";
import { construirHref } from "@/lib/catalogo/url";
import { DataLabel } from "@/components/ui/DataLabel";
import type { CategoriaId } from "@/lib/types";

/**
 * Server Component: enlaces reales, sin JS de por medio. El catálogo
 * filtrado por categoría tiene que funcionar con JavaScript desactivado.
 */
export function CategoriaFiltro({
  catActiva,
  searchParams,
}: {
  catActiva: CategoriaId | null;
  searchParams: URLSearchParams;
}) {
  /* La activa suma peso 700 al rojo y a la barra izquierda: el color solo
     se distinguía poco, y el peso se percibe antes que el tono (y también
     sin distinguir colores). */
  const itemClase = (activa: boolean) =>
    `block border-l-2 py-2.5 pl-3 text-[14px] transition-colors duration-150 ${
      activa
        ? "border-red font-bold text-red"
        : "border-transparent text-ink hover:border-line-strong"
    }`;

  return (
    <fieldset>
      <legend className="sr-only">Categoría</legend>
      <DataLabel className="mb-3 block text-muted">Categoría</DataLabel>
      <ul className="flex flex-col">
        <li>
          <Link
            href={construirHref("/catalogo", searchParams, { cat: null })}
            aria-current={catActiva === null ? "true" : undefined}
            className={itemClase(catActiva === null)}
          >
            Todas
          </Link>
        </li>
        {CATEGORIAS.map((cat) => {
          const activa = cat.id === catActiva;
          return (
            <li key={cat.id}>
              <Link
                href={construirHref("/catalogo", searchParams, { cat: cat.id })}
                aria-current={activa ? "true" : undefined}
                className={itemClase(activa)}
              >
                {cat.nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
