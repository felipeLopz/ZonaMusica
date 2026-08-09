import { IconPin } from "@/components/ui/Icons";
import { DIRECCION, NOMBRE } from "@/lib/config";

const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${NOMBRE}, ${DIRECCION}, Mendoza, Argentina`,
)}`;

/**
 * Mapa estilizado con el pin rojo, compartido por la home y /contacto.
 * Es una trama abstracta de calles, no un mapa real: enlaza a Google Maps.
 * En producción se puede reemplazar por un embed, pero el embed carga
 * scripts de terceros y rompe la estética en Lado B.
 */
export function MapaLocal({ className = "" }: { className?: string }) {
  return (
    <a
      href={MAPS_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Abrir ${DIRECCION}, Mendoza en Google Maps`}
      className={`group relative block aspect-4/3 overflow-hidden border border-line bg-art ${className}`}
    >
      <svg
        viewBox="0 0 400 300"
        aria-hidden="true"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        {[50, 110, 170, 230, 290, 350].map((x) => (
          <line
            key={`v${x}`}
            x1={x}
            y1="0"
            x2={x}
            y2="300"
            stroke="var(--line)"
            strokeWidth="2"
          />
        ))}
        {[40, 100, 160, 220, 260].map((y) => (
          <line
            key={`h${y}`}
            x1="0"
            y1={y}
            x2="400"
            y2={y}
            stroke="var(--line)"
            strokeWidth="2"
          />
        ))}
        <line x1="0" y1="0" x2="400" y2="300" stroke="var(--line)" strokeWidth="3" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <IconPin className="h-12 w-12 text-red transition-transform duration-200 group-hover:-translate-y-1" />
      </div>
      <span className="type-data absolute bottom-4 left-4 bg-surface px-3 py-2 text-ink">
        Abrir en Google Maps →
      </span>
    </a>
  );
}

export { MAPS_URL };
