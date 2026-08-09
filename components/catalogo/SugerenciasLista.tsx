"use client";

import { CATEGORIA_ICONOS, IconWhatsApp } from "@/components/ui/Icons";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { formatearPrecio } from "@/lib/formato";
import { waLink } from "@/lib/config";
import { MSJ_NO_ENCONTRADO } from "@/lib/mensajes";
import type {
  Rango,
  ResultadoSugerencias,
  SugerenciaEntidad,
  SugerenciaProducto,
} from "@/lib/catalogo/sugerencias";
import type { Opcion } from "@/lib/catalogo/useBuscador";

/**
 * El desplegable de sugerencias, sin saber de dónde cuelga.
 *
 * Lo usan el buscador del catálogo y la fila desplegable del header. La
 * diferencia entre los dos es dónde se posiciona la caja, así que eso lo
 * decide quien lo usa (className) y acá queda solo el contenido: los grupos
 * de marca y categoría, los productos con miniatura, y el estado sin
 * resultados.
 */
export function SugerenciasLista({
  resultado,
  activeIndex,
  idListbox,
  idOpcion,
  onHover,
  onElegir,
  texto,
  className = "",
}: {
  resultado: ResultadoSugerencias;
  activeIndex: number;
  idListbox: string;
  idOpcion: (i: number) => string;
  onHover: (i: number) => void;
  onElegir: (opcion: Opcion) => void;
  /** Lo escrito, para el mensaje de "no encontramos…" */
  texto: string;
  className?: string;
}) {
  return (
    <div className={className}>
      {resultado.hayResultados ? (
        <ul
          role="listbox"
          id={idListbox}
          aria-label="Sugerencias de búsqueda"
          className="py-2"
        >
          {resultado.entidades.length > 0 && (
            <li role="presentation" className="type-data px-4 pb-1 pt-2 text-muted">
              Marca y categoría
            </li>
          )}
          {resultado.entidades.map((entidad, i) => (
            <FilaEntidad
              key={`${entidad.tipo}-${entidad.tipo === "marca" ? entidad.slug : entidad.id}`}
              id={idOpcion(i)}
              entidad={entidad}
              activo={i === activeIndex}
              onHover={() => onHover(i)}
              onElegir={() => onElegir({ kind: "entidad", item: entidad })}
            />
          ))}

          {resultado.entidades.length > 0 && resultado.productos.length > 0 && (
            <li role="presentation" className="type-data px-4 pb-1 pt-3 text-muted">
              Productos
            </li>
          )}
          {resultado.productos.map((sug, i) => {
            const idx = resultado.entidades.length + i;
            return (
              <FilaProducto
                key={sug.producto.id}
                id={idOpcion(idx)}
                sugerencia={sug}
                activo={idx === activeIndex}
                onHover={() => onHover(idx)}
                onElegir={() => onElegir({ kind: "producto", item: sug })}
              />
            );
          })}
        </ul>
      ) : (
        <SinResultados texto={texto} />
      )}
    </div>
  );
}

/** Resalta en --red el tramo [rango.inicio, rango.fin) del texto ORIGINAL
    (con acentos). Los índices vienen de buscarSugerencias, calculados sobre
    el texto normalizado pero válidos sobre el original — ver el comentario
    largo en lib/catalogo/sugerencias.ts. */
function TextoResaltado({ texto, rango }: { texto: string; rango: Rango | null }) {
  if (!rango) return <>{texto}</>;
  return (
    <>
      {texto.slice(0, rango.inicio)}
      <mark className="bg-transparent font-semibold text-red">
        {texto.slice(rango.inicio, rango.fin)}
      </mark>
      {texto.slice(rango.fin)}
    </>
  );
}

const FILA_CLASE = (activo: boolean) =>
  `flex cursor-pointer items-center gap-3 px-4 py-2.5 ${activo ? "bg-surface" : ""}`;

function FilaEntidad({
  id,
  entidad,
  activo,
  onHover,
  onElegir,
}: {
  id: string;
  entidad: SugerenciaEntidad;
  activo: boolean;
  onHover: () => void;
  onElegir: () => void;
}) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={activo}
      onMouseEnter={onHover}
      onMouseDown={(e) => {
        // preventDefault: el input nunca pierde el foco al elegir con mouse.
        e.preventDefault();
        onElegir();
      }}
      className={FILA_CLASE(activo)}
    >
      <DataLabel className="shrink-0 text-muted">{entidad.etiqueta}</DataLabel>
      <span className="truncate font-sans text-[14px] text-ink">
        <TextoResaltado texto={entidad.nombre} rango={entidad.rango} />
      </span>
    </li>
  );
}

function FilaProducto({
  id,
  sugerencia,
  activo,
  onHover,
  onElegir,
}: {
  id: string;
  sugerencia: SugerenciaProducto;
  activo: boolean;
  onHover: () => void;
  onElegir: () => void;
}) {
  const { producto, rangoNombre, rangoMarca } = sugerencia;
  const Icono = CATEGORIA_ICONOS[producto.categoria];

  return (
    <li
      id={id}
      role="option"
      aria-selected={activo}
      onMouseEnter={onHover}
      onMouseDown={(e) => {
        e.preventDefault();
        onElegir();
      }}
      className={FILA_CLASE(activo)}
    >
      <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line bg-art">
        <Icono
          className="h-4 w-4 text-muted"
          role="img"
          aria-hidden={false}
          aria-label={`Foto pendiente: ${producto.nombre}`}
        />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-sans text-[14px] text-ink">
          <TextoResaltado texto={producto.nombre} rango={rangoNombre} />
        </span>
        <span className="type-data block truncate text-muted">
          <TextoResaltado texto={producto.marca} rango={rangoMarca} />
        </span>
      </span>
      <span className="shrink-0 whitespace-nowrap font-mono text-[12px] tracking-[0.02em] text-ink">
        {producto.precio !== undefined ? formatearPrecio(producto.precio) : "Consultar"}
      </span>
    </li>
  );
}

/** No es un error: en este rubro, buena parte del stock se consigue a
    pedido aunque no aparezca en la web. Mismo criterio que EstadoVacio. */
function SinResultados({ texto }: { texto: string }) {
  return (
    <div className="px-5 py-6 text-center">
      <p className="text-[13px] text-muted">
        No encontramos &quot;{texto}&quot; en el catálogo. Puede que lo tengamos
        igual: preguntanos por WhatsApp.
      </p>
      <div className="mt-4 flex justify-center">
        <Button
          size="sm"
          href={waLink(MSJ_NO_ENCONTRADO)}
          external
          icon={<IconWhatsApp className="h-4 w-4" />}
        >
          Consultar por WhatsApp
        </Button>
      </div>
    </div>
  );
}
