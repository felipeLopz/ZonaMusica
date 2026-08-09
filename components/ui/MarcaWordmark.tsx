/**
 * Identidad tipográfica de una marca: el nombre en Alfa Slab One.
 *
 * No tenemos los logos de las marcas y no podemos usarlos sin permiso
 * (ver NOTAS.md), así que la identidad se resuelve con tipografía en vez de
 * imagen. El día que se consigan los logos, este es el ÚNICO bloque que hay
 * que reemplazar por un <img src={`/logos/${marca.slug}.svg`} alt={nombre} />
 * — ni la sección de la home ni /marcas tocan el nombre de la marca en
 * ningún otro lado.
 */
export function MarcaWordmark({
  nombre,
  className = "",
}: {
  nombre: string;
  className?: string;
}) {
  return (
    <span
      className={`font-display leading-none text-ink transition-colors duration-150 group-hover:text-red ${className}`}
    >
      {nombre}
    </span>
  );
}
