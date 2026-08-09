import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PRODUCTOS } from "@/lib/data/productos";
import { getCategoria } from "@/lib/data/categorias";
import {
  descuentoPorcentaje,
  ESTADO_SCHEMA,
  getProductoPorSlug,
  productosRelacionados,
} from "@/lib/producto";
import { linkWhatsAppProducto } from "@/lib/mensajes";
import { formatearPrecio } from "@/lib/formato";
import { DIRECCION, esMarcaOficial, NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO, SITE_URL } from "@/lib/seo";
import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { IconWhatsApp } from "@/components/ui/Icons";
import { Galeria } from "@/components/producto/Galeria";
import { Breadcrumb } from "@/components/producto/Breadcrumb";
import { EstadoLinea } from "@/components/producto/EstadoLinea";
import { SpecsTable } from "@/components/producto/SpecsTable";
import { Relacionados } from "@/components/producto/Relacionados";
import { BarraMobile } from "@/components/producto/BarraMobile";
import { CompararToggle } from "@/components/comparar/CompararToggle";
import { AgregarConsultaFicha } from "@/components/consulta/AgregarConsulta";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return PRODUCTOS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const producto = getProductoPorSlug(slug);

  if (!producto) {
    return { title: `Producto no encontrado · ${NOMBRE}`, robots: ROBOTS_DEMO };
  }

  const title = `${producto.nombre} · ${producto.marca} · ${NOMBRE}`;

  return {
    title,
    description: producto.descripcionCorta,
    robots: ROBOTS_DEMO,
    openGraph: {
      title,
      description: producto.descripcionCorta,
      type: "website",
      locale: "es_AR",
      siteName: NOMBRE,
      url: `${SITE_URL}/catalogo/${producto.slug}`,
      images: [{ url: producto.imagenes[0], alt: `${producto.nombre} de ${producto.marca}` }],
    },
  };
}

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${NOMBRE}, ${DIRECCION}, Mendoza, Argentina`,
)}`;

export default async function ProductoPage({ params }: { params: Params }) {
  const { slug } = await params;
  const producto = getProductoPorSlug(slug);
  if (!producto) notFound();

  const categoria = getCategoria(producto.categoria);
  if (!categoria) notFound();

  const descuento = descuentoPorcentaje(producto);
  const relacionados = productosRelacionados(producto);
  const urlProducto = `${SITE_URL}/catalogo/${producto.slug}`;

  // Sin precio publicado, la oferta va sin "price": nunca se inventa un
  // valor ni se emite 0, que los buscadores leerían como precio real.
  const schemaProducto = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: producto.nombre,
    sku: producto.id,
    brand: { "@type": "Brand", name: producto.marca },
    description: producto.descripcion,
    image: producto.imagenes.map((img) => `${SITE_URL}${img}`),
    category: categoria.nombre,
    offers: {
      "@type": "Offer",
      ...(producto.precio !== undefined && { price: producto.precio }),
      priceCurrency: "ARS",
      availability: ESTADO_SCHEMA[producto.estado],
      url: urlProducto,
      seller: { "@type": "MusicStore", name: NOMBRE },
    },
  };

  const schemaBreadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: categoria.nombre,
        item: `${SITE_URL}/catalogo?cat=${categoria.id}`,
      },
      { "@type": "ListItem", position: 3, name: producto.nombre, item: urlProducto },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaProducto) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaBreadcrumb) }}
      />

      <Container className="py-8 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <Galeria
              imagenes={producto.imagenes}
              nombre={producto.nombre}
              categoria={producto.categoria}
            />
          </div>

          {/* Sticky solo en desktop: si la galería es más alta que el
              viewport, los CTA siguen a la vista mientras se scrollea. */}
          <div className="lg:sticky lg:top-20 lg:self-start">
            <Breadcrumb categoria={categoria} nombre={producto.nombre} />

            <DataLabel className="mt-6 block text-muted">{producto.marca}</DataLabel>
            <h1 className="type-h1 mt-2 text-ink">{producto.nombre}</h1>

            {producto.precio !== undefined ? (
              <div className="mt-6 flex flex-wrap items-baseline gap-3">
                <p className="font-mono text-[28px] leading-none tracking-[0.02em] text-ink">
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
              <p className="mt-6 font-mono text-[20px] leading-none tracking-[0.02em] text-muted">
                Consultar precio
              </p>
            )}

            <div className="mt-5">
              <EstadoLinea estado={producto.estado} />
              {/* Dato de confianza, no publicidad: mismo peso visual que el
                  resto del texto de apoyo de la página (--muted, sin ícono
                  ni rojo de marca). */}
              {esMarcaOficial(producto.marca) && (
                <p className="mt-2 text-[13px] text-muted">
                  Revendedor oficial {producto.marca} · Garantía oficial
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-4">
              {producto.descripcion.split("\n\n").map((parrafo) => (
                <p key={parrafo.slice(0, 40)} className="text-muted">
                  {parrafo}
                </p>
              ))}
            </div>

            {/* La acción principal es sumarlo a la consulta: sirve para uno
                o para diez. El WhatsApp directo baja a secundario, para quien
                quiere preguntar por este producto y nada más. */}
            <div className="mt-8">
              <AgregarConsultaFicha producto={producto} />
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                variant="secundaria"
                href={linkWhatsAppProducto(producto)}
                external
                icon={<IconWhatsApp className="h-4 w-4" />}
              >
                Consultar por WhatsApp
              </Button>
              <Button variant="secundaria" href={MAPS_URL} external>
                Cómo llegar al local
              </Button>
              <CompararToggle producto={producto} variante="ficha" />
            </div>

            <SpecsTable specs={producto.specs} />
          </div>
        </div>
      </Container>

      <Container className="pb-16 sm:pb-20">
        <Relacionados productos={relacionados} categoriaId={categoria.id} />
      </Container>

      {/* Deja aire para que la barra fija de mobile no tape el contenido */}
      <div aria-hidden="true" className="h-16 lg:hidden" />
      <BarraMobile producto={producto} />
    </main>
  );
}
