import { Button } from "@/components/ui/Button";
import { chipsDeFiltros, type FiltrosCatalogo } from "@/lib/catalogo/filtros";
import { waLink } from "@/lib/config";
import { MSJ_NO_ENCONTRADO } from "@/lib/mensajes";

/** El estado vacío no es un error: en este rubro, buena parte del stock se
    consigue a pedido. El CTA a WhatsApp es la oportunidad de venta. */
export function EstadoVacio({ filtros }: { filtros: FiltrosCatalogo }) {
  const chips = chipsDeFiltros(filtros);

  return (
    <div className="flex flex-col items-center border border-line bg-surface px-6 py-16 text-center">
      <h2 className="type-h3 text-ink">No encontramos productos con estos filtros</h2>

      {chips.length > 0 && (
        <p className="mt-3 max-w-md text-[14px] text-muted">
          Filtros activos: {chips.map((c) => c.label).join(" · ")}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
        <Button href={waLink(MSJ_NO_ENCONTRADO)} external>
          ¿No encontrás lo que buscás? Consultanos por WhatsApp
        </Button>
        <Button variant="secundaria" href="/guia">
          Hacer la guía de compra
        </Button>
        <Button variant="terciaria" href="/catalogo">
          Limpiar filtros
        </Button>
      </div>
    </div>
  );
}
