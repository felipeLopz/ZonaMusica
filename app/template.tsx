/**
 * Transición entre páginas.
 *
 * Va en un template.tsx y no en el layout porque son distintos: el layout se
 * mantiene montado entre rutas (por eso el header no parpadea), y el template
 * se vuelve a montar en cada navegación. Eso es justo lo que hace falta para
 * que la animación de entrada corra de nuevo en cada página.
 *
 * Corta a propósito: 260ms. Una transición larga entre páginas se disfruta
 * dos veces y molesta las cincuenta siguientes.
 *
 * Solo opacidad, sin los 8px de subida que pedía el brief: un transform acá
 * rompe el `position: fixed` de todo lo que vive dentro de la página. El
 * porqué, medido, está en la sección TRANSICIÓN ENTRE PÁGINAS de globals.css
 * y en NOTAS.md.
 *
 * Nada de cortinas ni barridos: además de cansar, tapan el contenido mientras
 * duran, y acá la persona está navegando un catálogo, no viendo una intro.
 *
 * Es CSS y no framer-motion por lo mismo que el modal: solo hay entrada (la
 * página vieja se desmonta en el acto), y así prefers-reduced-motion se
 * resuelve sin JS que pueda diferir entre servidor y cliente.
 *
 * NO envuelve al slot @modal: el modal es un slot paralelo del layout, así
 * que abrir la vista rápida no vuelve a montar este template y el catálogo de
 * abajo no se re-anima.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="transicion-pagina">{children}</div>;
}
