/**
 * El tilde que se dibuja al enviar la consulta.
 *
 * Es el único momento del sitio donde algo se completa: en todo el resto la
 * persona está mirando, filtrando o comparando. Por eso el gesto es más
 * largo que cualquier otro y se dibuja en dos tiempos —primero el círculo,
 * después el tilde— en vez de aparecer de una.
 *
 * El trazo usa el mismo truco que el cable de los botones: pathLength="100"
 * normaliza el recorrido, así el dasharray no depende del tamaño real del
 * svg.
 *
 * No lleva role ni aria-live: el texto que lo acompaña ("Consulta enviada")
 * ya es lo que anuncia el lector de pantalla. Un tilde decorativo repitiendo
 * el mismo mensaje sería ruido.
 *
 * Sin "use client": es SVG puro, sin estado ni eventos. Toda la animación
 * vive en CSS, así que puede renderizarse en el servidor.
 */
export function TildeEnviado() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 52 52"
      className="tilde-enviado h-12 w-12 shrink-0"
    >
      <circle
        className="tilde-enviado__circulo"
        cx="26"
        cy="26"
        r="23"
        pathLength="100"
      />
      <path
        className="tilde-enviado__trazo"
        d="M15 27.5 L22.5 35 L37.5 19"
        pathLength="100"
      />
    </svg>
  );
}
