/**
 * El vuelo a la consulta: un círculo rojo con el ícono del carrito sale del
 * botón "Agregar" y aterriza en el ícono del header.
 *
 * Es la confirmación de que el producto se agregó. Reemplaza al aviso de
 * texto —no conviven: son dos mensajes para la misma acción, y el vuelo ya
 * dice a dónde fue el producto, que es justo lo que el aviso no decía.
 *
 * Vive en un módulo suelto y no en un componente porque no tiene nada que
 * renderizar: crea un nodo, lo anima y lo borra. Meterlo en el árbol de
 * React obligaría a un estado por clon y a un re-render por cada vuelo.
 */

/** Marca el destino del vuelo. Lo pone el ícono de consulta del header. */
export const ATTR_DESTINO = "data-destino-consulta";

/** Máximo de clones a la vez. Con clics muy rápidos, el sexto no vuela. */
const MAX_CLONES = 5;

/** Diámetro del clon, en px. */
const TAMANIO = 34;

let volando = 0;

function leerToken(nombre: string, respaldo: string): string {
  if (typeof window === "undefined") return respaldo;
  const valor = getComputedStyle(document.documentElement)
    .getPropertyValue(nombre)
    .trim();
  return valor || respaldo;
}

function msDeToken(nombre: string, respaldo: number): number {
  const crudo = leerToken(nombre, `${respaldo}ms`);
  const n = parseFloat(crudo);
  if (Number.isNaN(n)) return respaldo;
  return crudo.endsWith("ms") ? n : n * 1000;
}

/** true si la persona pidió menos movimiento en su sistema. */
export function prefiereMenosMovimiento(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** El ícono del header, solo si está realmente visible en pantalla. */
function destinoVisible(): HTMLElement | null {
  const destino = document.querySelector<HTMLElement>(`[${ATTR_DESTINO}]`);
  if (!destino) return null;

  // getClientRects vacío = display:none o algún ancestro oculto. Es el caso
  // del menú mobile cerrado: no hay a dónde volar.
  if (destino.getClientRects().length === 0) return null;

  const r = destino.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;

  // Fuera del viewport (header scrolleado): tampoco se vuela, porque el
  // aterrizaje no se vería.
  const fueraDeVista =
    r.bottom < 0 ||
    r.top > window.innerHeight ||
    r.right < 0 ||
    r.left > window.innerWidth;
  return fueraDeVista ? null : destino;
}

function crearClon(desde: DOMRect): HTMLElement {
  const clon = document.createElement("div");
  clon.setAttribute("aria-hidden", "true");
  clon.className = "vuelo-clon";

  // El ícono del carrito, el mismo trazo que IconConsulta.
  clon.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M3 4h2.2l2.3 10.5h9.6L19 7H6" />
      <circle cx="9" cy="19" r="1.4" />
      <circle cx="17" cy="19" r="1.4" />
    </svg>`;

  // position: fixed y colgado del <body>, no del contenedor del botón: la
  // tarjeta del catálogo tiene overflow hidden en la zona de la foto y
  // cualquier panel con scroll lo recortaría a mitad de vuelo.
  clon.style.left = `${desde.left + desde.width / 2 - TAMANIO / 2}px`;
  clon.style.top = `${desde.top + desde.height / 2 - TAMANIO / 2}px`;

  return clon;
}

/**
 * Anima un clon desde `origen` hasta el ícono del header.
 *
 * LA TRAYECTORIA EN ARCO: un movimiento recto entre dos puntos se lee como
 * un salto o un glitch; un arco se lee como un objeto que vuela. Se resuelve
 * con dos transformaciones combinadas en el mismo keyframe —X y Y avanzan
 * con progresos distintos— en vez de con una curva de Bézier sobre una sola
 * propiedad.
 *
 * En el 50% del recorrido el clon ya hizo el 70% del desplazamiento
 * horizontal pero solo el 28% del vertical: eso lo deja alto y adelantado a
 * mitad de camino, o sea, describiendo una parábola. Los tres keyframes
 * alcanzan porque el navegador interpola entre ellos con la curva de salida.
 *
 * Devuelve una promesa que se resuelve al aterrizar.
 */
function animarClon(
  clon: HTMLElement,
  origen: DOMRect,
  destino: DOMRect,
): Promise<void> {
  const dx = destino.left + destino.width / 2 - (origen.left + origen.width / 2);
  const dy = destino.top + destino.height / 2 - (origen.top + origen.height / 2);

  const duracion = msDeToken("--mov-vuelo", 650);
  const curva = leerToken("--mov-vuelo-ease", "cubic-bezier(0.35, 0.05, 0.25, 1)");

  const animacion = clon.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate3d(${dx * 0.7}px, ${dy * 0.28}px, 0) scale(0.72)`,
        opacity: 1,
        offset: 0.5,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.4)`,
        opacity: 0.85,
      },
    ],
    { duration: duracion, easing: curva, fill: "forwards" },
  );

  return animacion.finished.catch(() => undefined).then(() => undefined);
}

/**
 * Dispara el vuelo. `origen` es el botón que se tocó.
 *
 * No hace nada y devuelve false si no hay a dónde volar o si la persona
 * pidió menos movimiento: en esos casos el llamador tiene que hacer rebotar
 * el contador igual, porque la confirmación no puede depender de la animación.
 */
export function volarALaConsulta(origen: HTMLElement | null): boolean {
  if (typeof window === "undefined") return false;
  if (prefiereMenosMovimiento()) return false;
  if (volando >= MAX_CLONES) return false;

  const destino = destinoVisible();
  if (!destino || !origen || origen.getClientRects().length === 0) return false;

  const rectOrigen = origen.getBoundingClientRect();
  const rectDestino = destino.getBoundingClientRect();

  const clon = crearClon(rectOrigen);
  document.body.appendChild(clon);
  volando += 1;

  // will-change solo mientras dura el vuelo: dejarlo puesto reserva memoria
  // de GPU por un elemento que ya no existe.
  clon.style.willChange = "transform, opacity";

  animarClon(clon, rectOrigen, rectDestino).then(() => {
    clon.style.willChange = "";
    clon.remove();
    volando -= 1;
    // El rebote del contador se dispara al aterrizar, no al hacer clic: es
    // lo que cierra el gesto.
    rebotarContador();
  });

  return true;
}

/** Rebote del contador del header. Se puede llamar solo, sin vuelo. */
export function rebotarContador(): void {
  if (typeof window === "undefined") return;
  const destino = document.querySelector<HTMLElement>(`[${ATTR_DESTINO}]`);
  const contador = destino?.querySelector<HTMLElement>("[data-contador-consulta]");
  if (!contador) return;

  if (prefiereMenosMovimiento()) return;

  // Reiniciar la clase: si ya la tenía puesta de un vuelo anterior, volver a
  // agregarla no reinicia la animación.
  contador.classList.remove("contador-rebote");
  // Forzar reflow para que el navegador registre la baja antes del alta.
  void contador.offsetWidth;
  contador.classList.add("contador-rebote");

  const limpiar = () => {
    contador.classList.remove("contador-rebote");
    contador.removeEventListener("animationend", limpiar);
  };
  contador.addEventListener("animationend", limpiar);
}
