/** "Oficial": mono, chica, en --red. Va junto al nombre de una marca en
    MARCAS_OFICIALES (home y /marcas) — ver lib/config.ts. */
export function EtiquetaOficial({ className = "" }: { className?: string }) {
  return <span className={`type-data text-red ${className}`}>Oficial</span>;
}
