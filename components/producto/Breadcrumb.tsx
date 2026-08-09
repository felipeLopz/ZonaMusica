import Link from "next/link";
import type { Categoria } from "@/lib/types";

export function Breadcrumb({
  categoria,
  nombre,
}: {
  categoria: Categoria;
  nombre: string;
}) {
  const sep = (
    <span aria-hidden="true" className="mx-2 text-muted">
      ›
    </span>
  );

  return (
    <nav aria-label="Migas de pan">
      <ol className="type-data flex flex-wrap items-center text-muted">
        <li>
          <Link href="/" className="transition-colors duration-150 hover:text-red">
            Inicio
          </Link>
        </li>
        <li aria-hidden="true">{sep}</li>
        <li>
          {/* Al catálogo ya filtrado por esta categoría */}
          <Link
            href={`/catalogo?cat=${categoria.id}`}
            className="transition-colors duration-150 hover:text-red"
          >
            {categoria.nombre}
          </Link>
        </li>
        <li aria-hidden="true">{sep}</li>
        <li aria-current="page" className="text-ink">
          {nombre}
        </li>
      </ol>
    </nav>
  );
}
