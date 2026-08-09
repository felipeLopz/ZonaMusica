import Image from "next/image";
import Link from "next/link";
import type { Producto } from "@/lib/types";
import type { FilaComparacion } from "@/lib/comparar/comparar";
import { CATEGORIA_ICONOS, IconWhatsApp } from "@/components/ui/Icons";
import { ScrollHorizontal } from "@/components/comparar/ScrollHorizontal";
import { Button } from "@/components/ui/Button";
import { linkWhatsAppProducto } from "@/lib/mensajes";
import { tieneFotoReal } from "@/lib/producto";

/*
  Tabla de datos de verdad: <table>, <thead>, <th scope>. Una grilla de divs
  se vería igual y sería inutilizable con lector de pantalla, que necesita
  los encabezados de fila y columna para leer "Tapa, Takamine GD11M-NS,
  Caoba" al moverse por las celdas.

  border-separate en vez de border-collapse: con collapse los bordes no
  acompañan a las celdas sticky y la primera columna queda sin línea al
  scrollear de costado.
*/

// Alto del header sticky del sitio (h-16): el encabezado de la tabla se
// pega justo debajo.
const TOP_STICKY = "top-16";

const CELDA = "border-b border-line px-4 py-3 align-top";
const ANCHO_COLUMNA = "min-w-[11rem] sm:min-w-[13rem]";

export function TablaComparacion({
  productos,
  filas,
  etiqueta,
}: {
  productos: Producto[];
  filas: FilaComparacion[];
  etiqueta: string;
}) {
  return (
    <ScrollHorizontal etiqueta={etiqueta}>
      <table className="w-full border-separate border-spacing-0 text-left">
        <caption className="sr-only">{etiqueta}</caption>

        <thead>
          <tr>
            <th
              scope="col"
              className={`sticky left-0 ${TOP_STICKY} z-30 w-[8.5rem] min-w-[8.5rem] border-b border-line bg-bg px-4 py-4 sm:w-[12rem] sm:min-w-[12rem]`}
            >
              <span className="sr-only">Característica</span>
            </th>

            {productos.map((producto) => {
              const Icono = CATEGORIA_ICONOS[producto.categoria];
              const conFoto = tieneFotoReal(producto);
              return (
                <th
                  key={producto.id}
                  scope="col"
                  className={`sticky ${TOP_STICKY} z-20 ${ANCHO_COLUMNA} border-b border-line bg-bg px-4 py-4 align-top font-normal`}
                >
                  <Link
                    href={`/catalogo/${producto.slug}`}
                    className="group block"
                    aria-label={`Ver la ficha de ${producto.nombre}`}
                  >
                    {/*
                      Contenedor idéntico para todas: 1:1 y ancho fijo, no
                      w-full. Las columnas de la tabla crecen con su
                      contenido —una con specs largas queda más ancha— así
                      que un cuadrado al 100% del ancho daba una foto
                      distinta por columna. Con max-w fijo, el recuadro mide
                      lo mismo en las tres y la comparación es pareja.

                      object-contain y no cover: en una comparación importa
                      ver el instrumento entero. Recortar una guitarra para
                      llenar el cuadrado esconde justo lo que se está
                      comparando. El p-2 lo separa del borde; como `fill`
                      posiciona contra la caja de padding, el padding se
                      respeta sin envoltorio extra.
                    */}
                    <span
                      className={`relative mx-auto flex aspect-square w-full max-w-[9rem] items-center justify-center overflow-hidden border border-line bg-art p-2 ${conFoto ? "foto-real" : ""}`}
                    >
                      {conFoto ? (
                        <Image
                          src={producto.imagenes[0]}
                          alt={`${producto.nombre}, ${producto.marca}`}
                          fill
                          sizes="9rem"
                          className="object-contain transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                        />
                      ) : (
                        <Icono
                          className="h-8 w-8 text-muted transition-transform duration-200 group-hover:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
                          role="img"
                          aria-hidden={false}
                          aria-label={`Foto pendiente: ${producto.nombre}`}
                        />
                      )}
                    </span>
                    <span className="mt-3 block font-sans text-[14px] font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-red">
                      {producto.nombre}
                    </span>
                  </Link>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {filas.map((fila) => (
            <tr key={fila.clave}>
              <th
                scope="row"
                className={`sticky left-0 z-10 ${CELDA} bg-bg font-normal`}
              >
                {/* Marcador de diferencia: forma además de color, para no
                    apoyarse solo en el rojo (WCAG 1.4.1). */}
                {!fila.iguales && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-2 left-0 w-[3px] bg-red"
                  />
                )}
                {!fila.iguales && (
                  <span className="sr-only">Con diferencias: </span>
                )}
                <span
                  className={`type-data ${fila.iguales ? "text-muted" : "text-ink"}`}
                >
                  {fila.clave}
                </span>
              </th>

              {fila.valores.map((valor, i) => (
                <td
                  key={productos[i].id}
                  className={`${CELDA} font-mono text-[13px] leading-relaxed tracking-[0.02em] ${
                    fila.iguales ? "text-muted" : "text-ink"
                  }`}
                >
                  {valor ?? (
                    <span className="text-muted">
                      <span aria-hidden="true">—</span>
                      <span className="sr-only">No especifica</span>
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>

        <tfoot>
          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 bg-bg px-4 py-4 text-left align-middle font-normal"
            >
              <span className="type-data text-muted">Consultar</span>
            </th>
            {productos.map((producto) => (
              <td key={producto.id} className="px-4 py-4 align-top">
                <Button
                  size="sm"
                  href={linkWhatsAppProducto(producto)}
                  external
                  ariaLabel={`Consultar por ${producto.nombre} por WhatsApp`}
                  icon={<IconWhatsApp className="h-4 w-4" />}
                  className="w-full"
                >
                  WhatsApp
                </Button>
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </ScrollHorizontal>
  );
}
