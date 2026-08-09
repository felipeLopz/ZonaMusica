"use client";

import Link from "next/link";
import { useCallback, type ReactNode } from "react";

/**
 * Único botón del sitio. Toda acción pasa por acá: no hay estilos de botón
 * sueltos en componentes (la apariencia vive en la sección BOTONES de
 * globals.css).
 *
 * Quedan afuera, y a propósito, cuatro controles que no son botones de
 * acción: el vinilo del selector de tema, el FAB de WhatsApp, la casilla
 * "Comparar" de las tarjetas y los controles de filtro (chips, paginación,
 * rango de precio). Están anotados en NOTAS.md.
 */

export type ButtonVariant = "primaria" | "secundaria" | "terciaria";
export type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Con href renderiza un Link de Next (o un <a> si external); sin él, un <button> */
  href?: string;
  /** Abre en pestaña nueva con rel de seguridad. Lo usan los enlaces a WhatsApp, Maps e Instagram. */
  external?: boolean;
  /**
   * Renderiza un <a> común —misma pestaña, carga de página completa— en vez
   * del Link de Next. Existe por un caso puntual: el "Ver ficha completa" del
   * modal de vista rápida. Ahí la URL ya es /catalogo/[slug] (la puso la ruta
   * interceptada), así que un Link al mismo href no navega a ningún lado; la
   * única forma de salir de la intercepción y llegar a la ficha real es una
   * navegación del navegador. Fuera de ese caso usá `href` a secas.
   */
  nativo?: boolean;
  disabled?: boolean;
  /** Nodo opcional a la izquierda del texto */
  icon?: ReactNode;
  onClick?: () => void;
  /** "submit" para el botón que envía un <form>; por defecto no envía nada */
  type?: "button" | "submit";
  className?: string;
  ariaLabel?: string;
  /**
   * ⚠️ Tratamiento propio del botón "Ver comparación" de la barra del
   * comparador: un LED que indica si ya hay productos suficientes. Es el
   * único botón donde el estado apagado comunica información. No usar en
   * ningún otro lado.
   */
  led?: "on" | "off";
};

/**
 * El cable: dos rectángulos superpuestos sobre el borde del botón. El de
 * abajo queda siempre tenue; el de arriba arranca sin dibujar y se completa
 * en el hover.
 *
 * pathLength="100" es lo que hace que funcione a cualquier ancho: normaliza
 * el perímetro a 100 unidades, así el dasharray no depende del tamaño real
 * del botón (ver el comentario largo en globals.css).
 *
 * El svg va SIN viewBox y los rect en 100%: así las unidades de usuario son
 * píxeles y no hay ninguna transformación de por medio. Con viewBox estirado
 * el trazo se cortaba en los botones anchos — está medido y explicado en
 * globals.css.
 */
function Cable() {
  return (
    <svg aria-hidden="true" className="btn-zm__cable">
      <rect className="btn-zm__base" x="0" y="0" width="100%" height="100%" pathLength="100" />
      <rect className="btn-zm__trazo" x="0" y="0" width="100%" height="100%" pathLength="100" />
    </svg>
  );
}

/**
 * La onda del clic: un círculo claro que se expande desde el punto exacto
 * donde se tocó.
 *
 * Va en pointerdown y no en click: en mobile el click llega bastante después
 * del toque, y una respuesta tardía se siente como que el botón no responde.
 *
 * El nodo se crea acá y se borra al terminar en vez de vivir en el estado de
 * React: son varias ondas posibles por botón y ninguna necesita re-render.
 *
 * Solo en primaria y secundaria. La terciaria no tiene caja donde contener el
 * círculo —es texto con una cuerda abajo— así que la onda se derramaría.
 */
function useOnda(activa: boolean) {
  return useCallback(
    (e: React.PointerEvent<HTMLElement>) => {
      if (!activa) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const caja = e.currentTarget;
      const r = caja.getBoundingClientRect();

      // Radio hasta la esquina más lejana: así la onda siempre termina de
      // cubrir el botón, se toque donde se toque.
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const radio = Math.max(
        Math.hypot(x, y),
        Math.hypot(r.width - x, y),
        Math.hypot(x, r.height - y),
        Math.hypot(r.width - x, r.height - y),
      );

      const onda = document.createElement("span");
      onda.setAttribute("aria-hidden", "true");
      onda.className = "btn-zm__onda";
      onda.style.left = `${x - radio}px`;
      onda.style.top = `${y - radio}px`;
      onda.style.width = `${radio * 2}px`;
      onda.style.height = `${radio * 2}px`;

      caja.appendChild(onda);
      onda.addEventListener("animationend", () => onda.remove(), { once: true });
    },
    [activa],
  );
}

export function Button({
  children,
  variant = "primaria",
  size = "md",
  href,
  external = false,
  nativo = false,
  disabled = false,
  icon,
  onClick,
  type = "button",
  className = "",
  ariaLabel,
  led,
}: ButtonProps) {
  const cls = `btn-zm btn-zm--${variant} btn-zm--${size} ${className}`.trim();
  const onPointerDown = useOnda(variant !== "terciaria" && !disabled);

  const contenido = (
    <>
      {variant !== "terciaria" && <Cable />}
      {variant === "terciaria" && (
        <span aria-hidden="true" className="btn-zm__cuerda" />
      )}
      {led && (
        <span aria-hidden="true" className={`btn-zm__led btn-zm__led--${led}`} />
      )}
      {icon && (
        <span aria-hidden="true" className="btn-zm__icono">
          {icon}
        </span>
      )}
      <span className="btn-zm__contenido">{children}</span>
    </>
  );

  // Un enlace deshabilitado no existe: si está deshabilitado va como <button>
  // aunque reciba href, para que el teclado y los lectores lo salteen igual.
  if (href && !disabled) {
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onClick}
          onPointerDown={onPointerDown}
          aria-label={ariaLabel}
          className={cls}
        >
          {contenido}
        </a>
      );
    }
    if (nativo) {
      return (
        <a
          href={href}
          onClick={onClick}
          onPointerDown={onPointerDown}
          aria-label={ariaLabel}
          className={cls}
        >
          {contenido}
        </a>
      );
    }
    // onClick también en el enlace: lo usan los que además de navegar tienen
    // que cerrar algo, como el "Ver el catálogo" del panel de consulta.
    return (
      <Link
        href={href}
        onClick={onClick}
        onPointerDown={onPointerDown}
        aria-label={ariaLabel}
        className={cls}
      >
        {contenido}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      onPointerDown={onPointerDown}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cls}
    >
      {contenido}
    </button>
  );
}
