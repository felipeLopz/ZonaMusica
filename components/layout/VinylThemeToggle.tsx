"use client";

import { useState } from "react";
import { useTheme } from "@/components/theme/ThemeProvider";

/**
 * El vinilo que alterna Lado A / Lado B. Muestra el estado ACTUAL:
 * disco claro con sol en tema A, disco oscuro con luna en tema B.
 *
 * Rotaciones en dos capas separadas (ver globals.css):
 * - loop de hover/foco con animation-play-state, sin montar/desmontar
 * - vuelta completa de 780ms al hacer clic, simultánea al cambio de tema
 */
export function VinylThemeToggle({ size = 38 }: { size?: number }) {
  const { theme, toggleTheme } = useTheme();
  const [spinning, setSpinning] = useState(false);
  // A 38px el agujero (r=2.1) se lee como suciedad sobre el ícono, no como
  // agujero: solo se dibuja en el tamaño grande del menú mobile.
  const showSpindle = size >= 60;

  const label =
    theme === "a" ? "Cambiar al tema oscuro" : "Cambiar al tema claro";

  return (
    <button
      type="button"
      onClick={() => {
        setSpinning(true);
        toggleTheme();
      }}
      aria-label={label}
      suppressHydrationWarning
      className="vinyl-btn block shrink-0 rounded-full"
      style={{ width: size, height: size }}
    >
      <span
        className={`vinyl-once ${spinning ? "is-spinning" : ""}`}
        onAnimationEnd={() => setSpinning(false)}
      >
        <span className="vinyl-loop">
          <svg viewBox="0 0 100 100" aria-hidden="true" className="block h-full w-full">
            {/* plato y borde */}
            <circle cx="50" cy="50" r="48" fill="var(--disc)" />
            <circle
              cx="50"
              cy="50"
              r="47.3"
              fill="none"
              stroke="var(--disc-edge)"
              strokeWidth="1.4"
            />
            {/* surcos: la referencia visual que hace legible el giro */}
            {[42, 37, 32, 27].map((r) => (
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
            {/* etiqueta central roja */}
            <circle cx="50" cy="50" r="19" fill="var(--red-solid)" />

            {/* sol */}
            <g className="vinyl-icon vinyl-icon-sun">
              <circle cx="50" cy="50" r="5.1" fill="var(--red-ink)" />
              {Array.from({ length: 8 }, (_, i) => {
                const a = (i * Math.PI) / 4;
                const cos = Math.cos(a);
                const sin = Math.sin(a);
                return (
                  <line
                    key={i}
                    x1={50 + 7.4 * cos}
                    y1={50 + 7.4 * sin}
                    x2={50 + 10.2 * cos}
                    y2={50 + 10.2 * sin}
                    stroke="var(--red-ink)"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>

            {/* luna: dos círculos, sin máscaras ni IDs que se repitan
                cuando el componente se monta más de una vez */}
            <g className="vinyl-icon vinyl-icon-moon">
              <circle cx="48" cy="50" r="9.2" fill="var(--red-ink)" />
              <circle cx="53.6" cy="46.6" r="8.2" fill="var(--red-solid)" />
            </g>

            {/* agujero: solo en el tamaño grande, ver showSpindle arriba */}
            {showSpindle && (
              <circle cx="50" cy="50" r="2.1" fill="var(--disc)" />
            )}
          </svg>
        </span>
      </span>
    </button>
  );
}
