import { descuentoPorcentaje, getProductoPorSlug } from "@/lib/producto";
import { linkWhatsAppProducto } from "@/lib/mensajes";
import { formatearPrecio } from "@/lib/formato";
import { esMarcaOficial } from "@/lib/config";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { IconWhatsApp } from "@/components/ui/Icons";
import { Galeria } from "@/components/producto/Galeria";
import { EstadoLinea } from "@/components/producto/EstadoLinea";
import { SpecsTable } from "@/components/producto/SpecsTable";
import { ModalProducto } from "@/components/producto/ModalProducto";
import { AgregarConsultaFicha } from "@/components/consulta/AgregarConsulta";

/**
 * Vista rápida: intercepta la navegación del catálogo a /catalogo/[slug] y
 * la muestra como modal, sin desmontar el catálogo que queda abajo.
 *
 * La ficha de app/catalogo/[slug] NO se reemplaza ni se duplica. Sigue
 * siendo la que se ve al abrir el link directo, al recargar y la que leen
 * los buscadores, con su Schema.org y su metadata. Esa parte no se toca
 * porque es la que sostiene los links que el comercio manda por WhatsApp.
 *
 * Acá va una versión reducida: lo necesario para decidir si el producto
 * interesa. Sin relacionados —alargan el modal y ya hay un camino a la
 * ficha completa abajo de todo— y sin Schema.org, que ya emite la ficha
 * real para esta misma URL.
 */

type Params = Promise<{ slug: string }>;

export default async function VistaRapidaPage({ params }: { params: Params }) {
  // params es una Promise en Next 15: sin await llega un objeto raro que
  // no tiene slug.
  const { slug } = await params;
  const producto = getProductoPorSlug(slug);

  // Sin notFound(): esto es un slot paralelo, y hacerlo fallar acá rompería
  // la página que está abajo. Un slug inexistente simplemente no abre modal
  // y la navegación sigue hasta la ficha real, que sí sabe dar su 404.
  if (!producto) return null;

  const descuento = descuentoPorcentaje(producto);
  const tituloId = `vista-rapida-${producto.slug}`;

  return (
    <ModalProducto tituloId={tituloId}>
      <div className="grid gap-8 p-5 pt-2 sm:p-8 lg:grid-cols-2 lg:gap-10">
        <div>
          <Galeria
            imagenes={producto.imagenes}
            nombre={producto.nombre}
            categoria={producto.categoria}
          />
        </div>

        <div>
          <DataLabel className="block text-muted">{producto.marca}</DataLabel>
          {/* h2 y no h1: el <h1> de esta URL es el de la ficha que está
              abajo. Es el destino del aria-labelledby del diálogo. */}
          <h2 id={tituloId} className="type-h2 mt-2 text-ink">
            {producto.nombre}
          </h2>

          {producto.precio !== undefined ? (
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <p className="font-mono text-[24px] leading-none tracking-[0.02em] text-ink">
                {formatearPrecio(producto.precio)}
              </p>
              {producto.precioAnterior && (
                <p className="font-mono text-[15px] text-muted line-through">
                  {formatearPrecio(producto.precioAnterior)}
                </p>
              )}
              {descuento !== null && (
                <span className="type-data bg-red-solid px-2.5 py-1.5 text-red-ink">
                  {descuento}% off
                </span>
              )}
            </div>
          ) : (
            <p className="mt-5 font-mono text-[18px] leading-none tracking-[0.02em] text-muted">
              Consultar precio
            </p>
          )}

          <div className="mt-5">
            <EstadoLinea estado={producto.estado} />
            {esMarcaOficial(producto.marca) && (
              <p className="mt-2 text-[13px] text-muted">
                Revendedor oficial {producto.marca} · Garantía oficial
              </p>
            )}
          </div>

          <p className="mt-5 text-muted">{producto.descripcionCorta}</p>

          <div className="mt-7">
            <AgregarConsultaFicha producto={producto} />
          </div>

          <div className="mt-4">
            <Button
              variant="secundaria"
              href={linkWhatsAppProducto(producto)}
              external
              icon={<IconWhatsApp className="h-4 w-4" />}
            >
              Consultar por WhatsApp
            </Button>
          </div>

          <SpecsTable specs={producto.specs} />

          {/* nativo: la URL ya es esta, así que un Link no llevaría a ningún
              lado. Ver el comentario de `nativo` en components/ui/Button.tsx. */}
          <div className="mt-8 border-t border-line pt-5">
            <Button variant="terciaria" href={`/catalogo/${producto.slug}`} nativo>
              Ver ficha completa
            </Button>
          </div>
        </div>
      </div>
    </ModalProducto>
  );
}
