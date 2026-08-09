import type { EstadoProducto } from "@/lib/types";
import type { Nivel, Uso } from "@/lib/guia/preguntas";

/**
 * ⚠️ ESTE ES EL ARCHIVO QUE SE AJUSTA CON EL COMERCIO.
 *
 * Acá vive la traducción entre "lo que responde el cliente" y "los tags del
 * catálogo" que usa el motor de puntaje (lib/guia/motor.ts). Nada de lógica
 * acá — son tablas de datos, pensadas para poder mirarlas con el dueño del
 * local y decir "che, esto no tiene sentido" sin tener que leer código.
 *
 * Cómo se usan: por cada respuesta de nivel y de uso, el motor suma +3 por
 * cada tag del producto que aparezca en la lista correspondiente. Un mismo
 * tag puede aparecer en varias listas (por ejemplo "acustica" en el nivel
 * "principiante" Y en el uso "casa") — eso está bien, cuenta las dos veces:
 * es una señal más fuerte, no una casualidad.
 *
 * Los tags de acá tienen que existir de verdad en lib/data/productos.ts. Un
 * tag que no está en ningún producto no rompe nada, simplemente nunca suma.
 */

/**
 * Nivel de experiencia → tags que hacen que un producto le sirva a alguien
 * en ese nivel.
 *
 * - principiante: nunca tocó. Instrumentos simples, sin electrónica que
 *   aprender, silenciosos si hace falta (para no molestar mientras aprende).
 * - algo: ya probó en casa por su cuenta. Un paso más de capacidad, pero
 *   sigue siendo un instrumento para uso doméstico.
 * - hace-rato: toca desde hace tiempo. Busca más control y mejor sonido,
 *   no necesariamente lo más avanzado del catálogo.
 * - vivo-graba: toca en vivo o graba. Necesita lo que un instrumento de
 *   entrada no tiene: salida de audio, efectos propios, transmisión estable.
 */
export const TAGS_POR_NIVEL: Record<Nivel, string[]> = {
  principiante: ["criolla", "clasica", "acustica", "pads-malla"],
  algo: ["dreadnought", "electronica", "jazz-bass", "auriculares"],
  "hace-rato": [
    "electronica-activa",
    "maple",
    "workstation",
    "arranger",
    "pedalera",
    "overdrive",
    "fuzz",
  ],
  "vivo-graba": [
    "electroacustica",
    "interfaz-audio",
    "multiefectos",
    "uhf",
    "clonado",
    "looper",
    "transacoustic",
  ],
};

/**
 * Para qué lo va a usar → tags que hacen que un producto sirva para eso.
 *
 * - casa: aprender o practicar solo, sin molestar. Nada que necesite
 *   amplificador ni configuración.
 * - ensayar: tocar acompañado. Entra el volumen y la proyección.
 * - vivo: subirse a un escenario. Entra la fiabilidad en vivo (UHF, looper,
 *   efectos propios) más que la sutileza de estudio.
 * - grabar: entra directo a la computadora o el sistema de grabación.
 */
export const TAGS_POR_USO: Record<Uso, string[]> = {
  casa: ["acustica", "criolla", "pads-malla", "auriculares"],
  ensayar: ["dreadnought", "electronica-activa", "jazz-bass", "maple", "pedalera"],
  vivo: ["transacoustic", "looper", "uhf", "vivo", "clonado", "multiefectos"],
  grabar: ["interfaz-audio", "electroacustica", "looper", "wifi", "multiefectos"],
};

/** Estado del producto → puntos. "Sin stock" resta a propósito: mejor
    recomendar algo que se puede llevar hoy que algo que hay que esperar sin
    saber cuánto. "A pedido" no suma ni resta: no es ideal, pero tampoco
    descarta al producto. */
export const PUNTOS_POR_ESTADO: Record<EstadoProducto, number> = {
  disponible: 2,
  "a-pedido": 0,
  "sin-stock": -5,
};

/**
 * Tag → frase corta para explicar "por qué te lo recomendamos". Se arma la
 * línea de motivo uniendo hasta dos de estas frases (las que efectivamente
 * sumaron puntos), así nunca es un texto genérico tipo "buena opción".
 *
 * Si se agrega un tag nuevo a TAGS_POR_NIVEL o TAGS_POR_USO y no tiene
 * entrada acá, el motor simplemente no lo menciona en la frase (no rompe),
 * pero conviene agregarla para que la recomendación siga siendo específica.
 */
export const FRASES_POR_TAG: Record<string, string> = {
  criolla: "es una criolla, el clásico punto de partida",
  clasica: "tiene cuerdas de nylon, más suaves para los dedos al principio",
  acustica: "no necesita amplificador para sonar",
  "pads-malla": "los pads de malla la hacen silenciosa para tocar en casa",
  dreadnought: "tiene el cuerpo grande que da volumen para tocar acompañado",
  electronica: "el módulo electrónico te deja practicar con auriculares",
  "jazz-bass": "es un Jazz Bass, el sonido más versátil para arrancar",
  auriculares: "podés practicar sin molestar a nadie",
  "electronica-activa": "la electrónica activa te da más control de tono",
  maple: "los cascos de maple dan un sonido más profesional",
  workstation: "es una workstation completa para tocar y producir",
  arranger: "trae acompañamientos automáticos para tocar sola o solo",
  pedalera: "la pedalera te arma el sonido para tocar con otros",
  overdrive: "tiene saturación para un sonido con más carácter",
  fuzz: "el fuzz le suma un sonido más agresivo",
  electroacustica: "tiene salida para conectarse a un amplificador o al sonido de la sala",
  "interfaz-audio": "tiene salida de audio para grabar directo a la compu",
  multiefectos: "trae los efectos que necesitás para tocar en vivo, todo en un lugar",
  uhf: "la transmisión UHF es la que se usa en escenarios profesionales",
  clonado: "clona amplificadores, así cambiás de sonido según lo que necesites",
  looper: "el looper te deja grabar capas y tocar como si fueran varios",
  transacoustic: "tiene efectos incorporados en la caja, sin pedales ni amplificador",
  vivo: "está pensado para presentaciones en vivo",
  wifi: "el Wi-Fi te deja compartir sonidos con la nube",
};
