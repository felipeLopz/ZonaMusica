/**
 * Vinilo con un surco cortado: la imagen del 404. Reusa la misma
 * construcción del disco del hero (anillos concéntricos + etiqueta roja),
 * pero con un surco interrumpido y el disco apenas ladeado.
 */
export function ViniloRayado({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      style={{ transform: "rotate(-8deg)" }}
    >
      <circle cx="50" cy="50" r="46" fill="var(--disc)" />
      <circle
        cx="50"
        cy="50"
        r="45.3"
        fill="none"
        stroke="var(--disc-edge)"
        strokeWidth="1.2"
      />

      {[40, 35, 30].map((r) => (
        <circle
          key={r}
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--groove)"
          strokeWidth="1.1"
        />
      ))}

      {/* El surco rayado: un anillo abierto, con el corte marcado en rojo */}
      <circle
        cx="50"
        cy="50"
        r="25"
        fill="none"
        stroke="var(--groove)"
        strokeWidth="1.1"
        strokeDasharray="100 57"
        transform="rotate(-30 50 50)"
      />
      <path
        d="M64 32 L78 20"
        stroke="var(--red)"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <circle cx="50" cy="50" r="17" fill="var(--red-solid)" />
      <circle cx="50" cy="50" r="2" fill="var(--disc)" />
    </svg>
  );
}
