export function formatearPrecio(precio: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(precio);
}

/** Versión compacta para chips angostos: "$1.500.000" → "$1,5M". */
export function formatearPrecioCorto(precio: number): string {
  if (precio >= 1_000_000) {
    const millones = precio / 1_000_000;
    const texto = millones % 1 === 0 ? millones.toFixed(0) : millones.toFixed(1);
    return `$${texto.replace(".", ",")}M`;
  }
  if (precio >= 1_000) {
    return `$${Math.round(precio / 1000)}mil`;
  }
  return formatearPrecio(precio);
}
