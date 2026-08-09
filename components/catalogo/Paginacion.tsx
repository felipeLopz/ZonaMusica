import Link from "next/link";
import { construirHref } from "@/lib/catalogo/url";

export function Paginacion({
  pagina,
  totalPaginas,
  searchParams,
}: {
  pagina: number;
  totalPaginas: number;
  searchParams: URLSearchParams;
}) {
  if (totalPaginas <= 1) return null;

  const href = (p: number) =>
    construirHref("/catalogo", searchParams, { pagina: p === 1 ? null : String(p) });

  // Ventana: primera, última, y un par alrededor de la actual. El resto
  // colapsa en "···" para no listar 40 números en catálogos grandes.
  const numeros = Array.from(
    new Set([1, totalPaginas, pagina - 1, pagina, pagina + 1]),
  )
    .filter((n) => n >= 1 && n <= totalPaginas)
    .sort((a, b) => a - b);

  // --muted y no --line: el borde identifica el control de página, y
  // --line no llega al 3:1 de WCAG 1.4.11 (ver globals.css).
  const claseFlecha = (deshabilitada: boolean) =>
    `type-data flex h-10 min-w-10 items-center justify-center border border-muted px-3 ${
      deshabilitada ? "pointer-events-none opacity-40" : "text-ink hover:border-line-strong"
    }`;

  return (
    <nav
      aria-label="Paginación del catálogo"
      className="mt-14 flex items-center justify-center gap-2"
    >
      <Link
        href={href(Math.max(1, pagina - 1))}
        aria-disabled={pagina === 1}
        aria-label="Página anterior"
        className={claseFlecha(pagina === 1)}
      >
        ←
      </Link>

      {numeros.map((n, i) => {
        const anterior = numeros[i - 1];
        const salto = anterior !== undefined && n - anterior > 1;
        return (
          <span key={n} className="flex items-center gap-2">
            {salto && (
              <span aria-hidden="true" className="type-data text-muted">
                ···
              </span>
            )}
            <Link
              href={href(n)}
              aria-current={n === pagina ? "page" : undefined}
              className={`type-data flex h-10 min-w-10 items-center justify-center border px-3 ${
                n === pagina
                  ? "border-red-solid bg-red-solid text-red-ink"
                  : "border-muted text-ink hover:border-line-strong"
              }`}
            >
              {n}
            </Link>
          </span>
        );
      })}

      <Link
        href={href(Math.min(totalPaginas, pagina + 1))}
        aria-disabled={pagina === totalPaginas}
        aria-label="Página siguiente"
        className={claseFlecha(pagina === totalPaginas)}
      >
        →
      </Link>
    </nav>
  );
}
