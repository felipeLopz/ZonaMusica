"use client";

import { useState } from "react";
import Image from "next/image";
import { CATEGORIA_ICONOS } from "@/components/ui/Icons";
import type { CategoriaId } from "@/lib/types";

/**
 * Galería de la ficha. Sin lightbox ni zoom a propósito: suman complejidad
 * y no mueven la conversión, que acá pasa por el botón de WhatsApp.
 *
 * Mezcla dos casos: productos con foto real (/productos-ref/, provisorias —
 * ver el comentario grande en lib/data/productos.ts) y productos que todavía
 * no tienen y muestran el ícono de categoría (ver tieneFotoReal en
 * lib/producto.ts).
 */
export function Galeria({
  imagenes,
  nombre,
  categoria,
}: {
  imagenes: string[];
  nombre: string;
  categoria: CategoriaId;
}) {
  const [activa, setActiva] = useState(0);
  const Icono = CATEGORIA_ICONOS[categoria];
  const total = imagenes.length;
  const conFoto = imagenes[0]?.startsWith("/productos-ref/") ?? false;

  function onKeyDown(e: React.KeyboardEvent) {
    if (total < 2) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiva((i) => (i + 1) % total);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiva((i) => (i - 1 + total) % total);
    }
  }

  return (
    <div
      role="group"
      aria-label={`Imágenes de ${nombre}${total > 1 ? ". Usá las flechas izquierda y derecha para cambiar de imagen" : ""}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      <div
        className={`relative flex aspect-square items-center justify-center overflow-hidden border border-line bg-art ${conFoto ? "foto-real" : ""}`}
      >
        {conFoto ? (
          <Image
            key={imagenes[activa]}
            src={imagenes[activa]}
            alt={`${nombre}, imagen ${activa + 1} de ${total}`}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
            priority
          />
        ) : (
          <Icono
            className="h-24 w-24 text-muted"
            role="img"
            aria-hidden={false}
            aria-label={`Foto pendiente de ${nombre}, imagen ${activa + 1} de ${total}`}
          />
        )}
      </div>

      {total > 1 && (
        <>
          <ul className="mt-3 flex gap-3">
            {imagenes.map((img, i) => (
              <li key={img}>
                <button
                  type="button"
                  onClick={() => setActiva(i)}
                  aria-label={`Ver imagen ${i + 1} de ${total}`}
                  aria-current={i === activa ? "true" : undefined}
                  // --muted y no --line en el estado inactivo: el borde
                  // identifica la miniatura, y --line no llega al 3:1 (ver globals.css).
                  className={`relative flex h-16 w-16 items-center justify-center overflow-hidden border-2 bg-art transition-colors duration-150 ${
                    i === activa ? "border-red" : "border-muted hover:border-line-strong"
                  }`}
                >
                  {conFoto ? (
                    <Image
                      src={img}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  ) : (
                    <Icono
                      className={`h-6 w-6 ${i === activa ? "text-red" : "text-muted"}`}
                    />
                  )}
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className="type-data mt-3 text-muted">
            Imagen {activa + 1} de {total}
          </p>
        </>
      )}
    </div>
  );
}
