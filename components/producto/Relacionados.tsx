import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { CategoriaId, Producto } from "@/lib/types";

export function Relacionados({
  productos,
  categoriaId,
}: {
  productos: Producto[];
  categoriaId: CategoriaId;
}) {
  if (productos.length === 0) return null;

  /* Cuando el producto es el único de su categoría, los relacionados vienen
     de otras: llamarlos "de la misma familia" sería mentir, y el "Ver todo"
     a una categoría de un solo producto no lleva a ningún lado. */
  const hayDeLaMismaCategoria = productos.some((p) => p.categoria === categoriaId);

  return (
    <section aria-labelledby="relacionados-titulo" className="border-t border-line pt-14">
      <div id="relacionados-titulo">
        <SectionHeading
          eyebrow="También te puede interesar"
          title={
            hayDeLaMismaCategoria
              ? "Otros de la misma familia"
              : "Otros del catálogo"
          }
          verTodoHref={hayDeLaMismaCategoria ? `/catalogo?cat=${categoriaId}` : "/catalogo"}
        />
      </div>

      <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {productos.map((p) => (
          <li key={p.id}>
            <ProductCard producto={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
