import type { ReactNode } from "react";

/** Texto de datos: Space Mono, mayúsculas, tracking ancho. */
export function DataLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <span className={`type-data ${className}`}>{children}</span>;
}
