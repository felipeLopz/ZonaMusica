import type { CategoriaId } from "@/lib/types";
import type { ComponentProps, JSX } from "react";

type IconProps = ComponentProps<"svg">;

/* Íconos de trazo geométrico, en la línea "disquería" de la marca.
   Heredan color con currentColor: el hover rojo lo maneja el contenedor. */

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

function Svg({ children, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...stroke} {...props}>
      {children}
    </svg>
  );
}

export function IconGuitarra(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="9" cy="15.5" r="5" />
      <circle cx="9" cy="15.5" r="1.4" />
      <path d="M12.5 12 20 4.5M18 3l3 3-1.5 1.5-3-3z" />
    </Svg>
  );
}

export function IconBajo(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="8" cy="16.5" r="4.5" />
      <path d="M11 13 21 3" />
      <path d="M18.4 4.1l1.5 1.5M20 2.5l1.5 1.5" />
    </Svg>
  );
}

export function IconBateria(props: IconProps) {
  return (
    <Svg {...props}>
      <ellipse cx="12" cy="12.5" rx="8" ry="3" />
      <path d="M4 12.5v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5" />
      <path d="M7 9.5 4 4M17 9.5 20 4" />
    </Svg>
  );
}

export function IconTeclado(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="8" width="18" height="9" rx="1" />
      <path d="M7.5 8v5.5M12 8v5.5M16.5 8v5.5" />
    </Svg>
  );
}

/** Cable de instrumento terminado en conector: el ícono de efectos. */
export function IconCable(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 10h13" />
      <path d="M16 10c2.5 0 4 1.5 4 4v1" />
      <circle cx="20" cy="17.5" r="2.5" />
      <path d="M7 10v2.5M10.5 10v2.5M14 10v2.5" />
    </Svg>
  );
}

export function IconAuriculares(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="3" y="14" width="4" height="6" rx="1.5" />
      <rect x="17" y="14" width="4" height="6" rx="1.5" />
    </Svg>
  );
}

export const CATEGORIA_ICONOS: Record<
  CategoriaId,
  (props: IconProps) => JSX.Element
> = {
  guitarras: IconGuitarra,
  efectos: IconCable,
  baterias: IconBateria,
  audio: IconAuriculares,
  bajos: IconBajo,
  teclados: IconTeclado,
};

export function IconWhatsApp(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" {...props}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.6-6.1c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.4-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.4 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

export function IconPin(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 21s-7-5.8-7-11a7 7 0 0 1 14 0c0 5.2-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </Svg>
  );
}

export function IconInstagram(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.2 6.8h.01" />
    </Svg>
  );
}

export function IconPlus(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 6v12M6 12h12" />
    </Svg>
  );
}

export function IconMenos(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 12h12" />
    </Svg>
  );
}

export function IconCheck(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Svg>
  );
}

/** Carrito: es el ícono que la gente reconoce para "lista de cosas". El
    texto que lo acompaña nunca dice carrito ni comprar — dice consulta. */
export function IconConsulta(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M3 4h2.2l2.3 10.5h9.6L19 7H6" />
      <circle cx="9" cy="19" r="1.4" />
      <circle cx="17" cy="19" r="1.4" />
    </Svg>
  );
}

export function IconFiltros(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 5h16l-6 7.5V19l-4 2v-8.5L4 5Z" />
    </Svg>
  );
}

export function IconBuscar(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m20 20-4.8-4.8" />
    </Svg>
  );
}
