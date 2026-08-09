import Image from "next/image";
import Link from "next/link";
import type { Producto } from "@/lib/types";
import { CATEGORIA_ICONOS } from "@/components/ui/Icons";
import { DataLabel } from "@/components/ui/DataLabel";
import { formatearPrecio } from "@/lib/formato";
import { ESTADO_CORTO, tieneFotoReal } from "@/lib/producto";
import { CompararToggle } from "@/components/comparar/CompararToggle";
import { AgregarConsultaCard } from "@/components/consulta/AgregarConsulta";

function badgePromoDe(producto: Producto): string | null {
  if (producto.precio !== undefined && producto.precioAnterior) return "Oferta";
  if (producto.tags.includes("promocion")) return "Promoción";
  if (producto.tags.includes("ultimas-unidades")) return "Últimas unidades";
  if (producto.tags.includes("nuevo-ingreso")) return "Nuevo ingreso";
  return null;
}

export function ProductCard({ producto }: { producto: Producto }) {
  const badgePromo = badgePromoDe(producto);
  // "disponible" no lleva badge: es el caso normal y ensuciaría la grilla.
  const badgeEstado =
    producto.estado === "disponible" ? null : ESTADO_CORTO[producto.estado];
  const Icono = CATEGORIA_ICONOS[producto.categoria];
  const conFoto = tieneFotoReal(producto);

  return (
    <article className="group relative flex flex-col border border-line bg-surface">
      {/* El borde que se dibuja al hover: mismo gesto que el cable de los
          botones, en versión más fina y más rápida para no competir con él
          (ver la sección BORDE DE LAS TARJETAS en globals.css). Va sin
          viewBox y con el rect al 100% por el mismo motivo que el del botón:
          sin transformación de por medio, pathLength normaliza sobre el
          perímetro real. */}
      <svg aria-hidden="true" className="tarjeta-borde">
        <rect x="0" y="0" width="100%" height="100%" pathLength="100" />
      </svg>

      {/* Stretched link: cubre toda la tarjeta pero queda por debajo (z-10)
          de las acciones del pie (z-20), así no anida un <a> dentro de otro.

          Desde el catálogo esta navegación la intercepta app/@modal y abre la
          vista rápida en vez de cambiar de página; el href sigue siendo la
          ficha real, que es lo que se ve al abrirlo en pestaña nueva, al
          copiarlo o al recargar. */}
      <Link
        href={`/catalogo/${producto.slug}`}
        // scroll={false}: esta navegación abre la vista rápida sin cambiar de
        // página. El scroll al tope que hace Next por defecto movía el
        // catálogo debajo del modal, y al cerrarlo la persona aparecía en
        // otro lugar del que estaba. La ficha real, cuando se abre de
        // verdad (link directo, pestaña nueva, recarga), la scrollea el
        // navegador por su cuenta.
        scroll={false}
        className="absolute inset-0 z-10"
        aria-label={`Ver ${producto.nombre}, ${producto.marca}`}
      />

      {/* Zona de imagen 1:1, como una tapa de disco. Placeholder de ícono
          para los productos que todavía no tienen foto (ver tieneFotoReal
          en lib/producto.ts). */}
      <div
        className={`relative flex aspect-square items-center justify-center overflow-hidden bg-art ${conFoto ? "foto-real" : ""}`}
      >
        {conFoto ? (
          <Image
            src={producto.imagenes[0]}
            alt={`${producto.nombre}, ${producto.marca}`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <Icono
            className="foto-pendiente text-muted transition-transform duration-200 group-hover:scale-[1.03]"
            role="img"
            aria-hidden={false}
            aria-label={`Foto pendiente: ${producto.nombre}`}
          />
        )}
        {badgePromo && (
          <span className="type-data absolute left-3 top-3 bg-red-solid px-2.5 py-1.5 text-red-ink">
            {badgePromo}
          </span>
        )}
        {badgeEstado && (
          <span className="type-data absolute right-3 top-3 border border-line-strong bg-bg px-2.5 py-1.5 text-ink">
            {badgeEstado}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-end p-4">
        <div>
          <DataLabel className="mb-1 block text-muted">
            {producto.marca}
          </DataLabel>
          <h3 className="font-sans text-[15px] font-semibold leading-snug text-ink">
            {producto.nombre}
          </h3>
          {producto.precio !== undefined ? (
            <p className="mt-2 font-mono text-[13px] tracking-[0.04em] text-ink">
              {formatearPrecio(producto.precio)}
              {producto.precioAnterior && (
                <span className="ml-2 text-muted line-through">
                  {formatearPrecio(producto.precioAnterior)}
                </span>
              )}
            </p>
          ) : (
            <p className="mt-2 font-mono text-[13px] tracking-[0.04em] text-muted">
              Consultar precio
            </p>
          )}
        </div>
      </div>

      {/*
        Pie de dos celdas. Antes acá convivían el botón circular de WhatsApp
        y la casilla de comparar, y sumar "Agregar" hacía tres controles en
        una tarjeta de 160px: se amontonaban y ninguno se entendía.

        El WhatsApp directo salió de la tarjeta. No se perdió el camino: la
        ficha lo tiene como CTA secundario, y para preguntar por varios
        productos la consulta es mejor que mandar un mensaje por cada uno.

        Quedan dos acciones separadas por una línea, cada una en su mitad:
        agregar (en --ink, es la acción) y comparar (en --muted, es una
        casilla de selección). Van sobre el stretched link (z-20).
      */}
      <div className="relative z-20 grid grid-cols-2 divide-x divide-line border-t border-line">
        <AgregarConsultaCard producto={producto} />
        <CompararToggle producto={producto} />
      </div>
    </article>
  );
}
