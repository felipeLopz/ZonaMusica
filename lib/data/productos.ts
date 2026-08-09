import type { Producto } from "@/lib/types";

// Catálogo real del comercio. El comercio no publica precios: ningún
// producto lleva `precio` y la UI muestra "Consultar precio".
//
// ⚠️⚠️⚠️ IMÁGENES PROVISORIAS — REEMPLAZAR ANTES DE PRODUCCIÓN ⚠️⚠️⚠️
// Los productos que apuntan a "/productos-ref/<slug>.webp" tienen una foto de
// referencia bajada de internet (sitio oficial del fabricante o un
// distribuidor/tienda grande), SOLO para poder maquetar el sitio con fotos
// reales en vez de íconos. No son fotos del stock del comercio.
//
// Origen y licencia de cada una, con notas de qué mirar antes de
// reemplazarlas (color/modelo que no coincide exacto, etc.): ver
// fotos-referencia.md en la raíz del proyecto — ahí está TODO el detalle,
// incluida la advertencia legal completa (algunas son de terceros y no
// deberían mostrarse al cliente ni quedar en producción).
//
// Cuando lleguen las fotos reales del comercio:
//   1. Poner las fotos nuevas en /public/productos/<slug>.jpg (o el formato
//      que sea) y actualizar el campo `imagenes` de cada producto.
//   2. Borrar la carpeta /public/productos-ref/ entera.
//   3. Borrar fotos-referencia.md.
//   4. Borrar este comentario.
// Los productos sin foto de referencia (por ahora, Gracia Campero) siguen
// apuntando al placeholder de ícono de siempre — no hace falta tocarlos.
export const PRODUCTOS: Producto[] = [
  // --- GUITARRAS ---
  {
    id: "g1",
    slug: "takamine-gln12e-ns",
    nombre: "Takamine GLN12E NS",
    marca: "Takamine",
    categoria: "guitarras",
    imagenes: ["/productos-ref/takamine-gln12e-ns.webp"],
    descripcionCorta:
      "Electroacústica de cuerpo NEX con ecualizador de 3 bandas y afinador integrado.",
    descripcion:
      "Combina la calidad de la G Series de Takamine con un formato cómodo y un sonido equilibrado. Es una opción ideal tanto para quien está dando sus primeros pasos como para el músico que necesita una electroacústica confiable para tocar en vivo.\n\nSu cuerpo NEX, de tamaño intermedio, ofrece comodidad al tocar sin resignar proyección ni presencia sonora.",
    specs: {
      Cuerpo: "NEX",
      Tapa: "Abeto",
      "Aros y fondo": "Okoume",
      Mástil: "Caoba",
      Diapasón: "Jatoba",
      Electrónica: "Takamine TP-3G",
      Ecualizador: "3 bandas con afinador incorporado",
    },
    estado: "disponible",
    destacado: true,
    tags: ["electroacustica", "promocion"],
  },
  {
    id: "g2",
    slug: "takamine-gd11m-ns",
    nombre: "Takamine GD11M-NS",
    marca: "Takamine",
    categoria: "guitarras",
    imagenes: ["/productos-ref/takamine-gd11m-ns.webp"],
    descripcionCorta:
      "Acústica dreadnought de caoba, con graves definidos y mucho volumen.",
    descripcion:
      "Une la construcción de la Serie G con un sonido cálido y un formato pensado para quienes buscan potencia y proyección.\n\nEl cuerpo Dreadnought entrega graves definidos, gran volumen y una respuesta pareja para acompañamiento, rasgueos y distintos estilos.",
    specs: {
      Cuerpo: "Dreadnought",
      Tapa: "Caoba",
      "Aros y fondo": "Caoba",
      Mástil: "Caoba",
      Diapasón: "Laurel",
      "Ancho de cejuela": "42,5 mm",
    },
    estado: "disponible",
    destacado: true,
    tags: ["acustica", "dreadnought", "promocion"],
  },
  {
    id: "g3",
    slug: "yamaha-transacoustic-tas3-c",
    nombre: "Yamaha TransAcoustic TAS3 C",
    marca: "Yamaha",
    categoria: "guitarras",
    imagenes: ["/productos-ref/yamaha-transacoustic-tas3-c.webp"],
    descripcionCorta:
      "Acústica con reverb, chorus, delay y looper integrados, sin necesidad de amplificador.",
    descripcion:
      "La TransAcoustic redefine la forma de tocar una acústica: los efectos suenan desde la propia caja de la guitarra, sin amplificadores ni pedales externos.\n\nSuma un looper con sensor táctil para armar capas y conectividad Bluetooth para tocar encima de tus canciones. Una acústica de alta gama con herramientas que cambian cómo practicás y componés.",
    specs: {
      Cuerpo: "Concert con cutaway",
      Tapa: "Abeto Sitka macizo con tratamiento A.R.E.",
      "Fondo y aros": "Caoba maciza",
      Efectos: "Reverb, Chorus y Delay",
      Looper: "Con sensor táctil",
      Conectividad: "Bluetooth",
      App: "Compatible con TAG Remote",
      Batería: "Recargable con carga magnética",
    },
    estado: "disponible",
    destacado: true,
    tags: ["acustica", "transacoustic", "bluetooth", "looper", "nuevo-ingreso"],
  },
  {
    id: "g4",
    slug: "gracia-campero",
    nombre: "Gracia Campero",
    marca: "Gracia",
    categoria: "guitarras",
    imagenes: ["/productos/gracia-campero.jpg"],
    descripcionCorta:
      "Criolla de edición limitada, tamaño 3/4, con tapa de abeto macizo.",
    descripcion:
      "Una criolla de edición limitada que combina construcción cuidada con una selección de maderas pensada para una respuesta acústica generosa.\n\nLa tapa de abeto macizo le aporta mayor proyección y una respuesta más dinámica, lo que la vuelve interesante para quien busca dar un paso más en su sonido.",
    specs: {
      Edición: "Limitada",
      Tamaño: "3/4 (mediana / concierto)",
      Tapa: "Abeto macizo",
      "Aros y fondo": "Caoba",
      Mástil: "Cedro paraguayo",
      "Diapasón y puente": "Nogal seleccionado",
      Clavijero: "Grabado y niquelado",
    },
    estado: "disponible",
    destacado: true,
    tags: ["criolla", "clasica", "edicion-limitada", "nuevo-ingreso"],
  },

  // --- BAJOS ---
  {
    id: "b1",
    slug: "squier-jazz-bass-deluxe-iv",
    nombre: "Squier Jazz Bass Deluxe IV",
    marca: "Squier",
    categoria: "bajos",
    imagenes: ["/productos-ref/squier-jazz-bass-deluxe-iv.webp"],
    descripcionCorta:
      "El clásico Jazz Bass con electrónica activa y selector slap.",
    descripcion:
      "Conserva el diseño y la personalidad del Jazz Bass tradicional, pero incorpora electrónica activa y controles que amplían bastante las posibilidades sonoras.\n\nCon el carácter clásico del Jazz Bass y más flexibilidad para moldear el sonido, funciona igual de bien en ensayo, estudio y escenario. Disponible también en versión de 5 cuerdas: consultanos.",
    specs: {
      Cuerpo: "Basswood con acabado en poliuretano",
      Mástil: 'Arce con perfil "C"',
      Escala: '34"',
      Trastes: "20 Medium Jumbo",
      Pastillas: "Dos Single-Coil Jazz Bass",
      Electrónica: "Activa",
      Controles: "Volumen, Balance, Agudos, Medios y Graves",
      Selector: "Slap",
      Puente: "Estándar de 4 selletas",
      Clavijeros: "Abiertos",
    },
    estado: "disponible",
    destacado: false,
    tags: ["bajo", "jazz-bass", "electronica-activa"],
  },

  // --- BATERÍAS ---
  {
    id: "d1",
    slug: "pearl-decade-maple-dmp925sp-c-262",
    nombre: "Pearl Decade Maple DMP925SP/C 262",
    marca: "Pearl",
    categoria: "baterias",
    imagenes: ["/productos-ref/pearl-decade-maple-dmp925sp-c-262.webp"],
    descripcionCorta:
      "Batería acústica de cascos 100% maple, con acabado Satin Black Burst.",
    descripcion:
      "Pensada para bateristas que buscan sonido profesional, buena respuesta y la confiabilidad que caracteriza a Pearl.\n\nLos cascos de maple y el sistema de montaje Opti-Loc le dan un sonido resonante y equilibrado, con buena estabilidad tanto en ensayo como en vivo.",
    specs: {
      Cascos: "100% maple de 6 capas (5,4 mm)",
      Construcción: "Pearl Superior Shell Technology (SST)",
      Bombo: '22"x18"',
      Toms: '10"x7" y 12"x8"',
      "Floor tom": '16"x16"',
      Redoblante: '14"x5,5"',
      Montaje: "Sistema Opti-Loc",
      Incluye: "Dos soportes de tom TH-900I/C",
      Acabado: "Satin Black Burst (#262)",
    },
    estado: "disponible",
    destacado: true,
    tags: ["bateria", "acustica", "maple"],
  },
  {
    id: "d2",
    slug: "carlsbro-csd35m",
    nombre: "Carlsbro CSD35M",
    marca: "Carlsbro",
    categoria: "baterias",
    imagenes: ["/productos-ref/carlsbro-csd35m.webp"],
    descripcionCorta:
      "Batería electrónica con pads de malla, ideal para practicar en casa.",
    descripcion:
      "Una buena puerta de entrada a la batería electrónica: los pads de malla dan una sensación de ejecución mucho más natural y silenciosa que los pads de goma.\n\nEl módulo trae variedad de kits, metrónomo y funciones de entrenamiento, así que sirve tanto para estudiar como para tocar sobre tus canciones.",
    specs: {
      Pads: "De malla",
      Módulo: "Amplia variedad de kits y sonidos",
      Entrenamiento: "Metrónomo y funciones de práctica",
      Conectividad: "USB/MIDI",
      Entradas: "Auxiliar",
      Salidas: "Auriculares y salidas de audio",
      Rack: "Compacto de fácil armado",
    },
    estado: "disponible",
    destacado: false,
    tags: ["bateria", "electronica", "pads-malla"],
  },

  // --- TECLADOS ---
  {
    id: "t1",
    slug: "yamaha-psr-sx720",
    nombre: "Yamaha PSR-SX720+",
    marca: "Yamaha",
    categoria: "teclados",
    imagenes: ["/productos-ref/yamaha-psr-sx720.webp"],
    descripcionCorta:
      "Arranger workstation con más de 1.300 voces y tecnología heredada del Genos2.",
    descripcion:
      "Reúne herramientas pensadas para llevar la interpretación a otro nivel, con sonidos de gran realismo y estilos de acompañamiento que toman tecnología del Genos2.\n\nPara tecladistas y performers que necesitan un instrumento que responda tanto en el escenario como en la producción musical.",
    specs: {
      "Voces y estilos": "Más de 1.300 voces y 450 estilos de acompañamiento",
      Articulación: "Super Articulation Plus (S.Art+)",
      Portamento: "Crossfade Portamento",
      Estilos: "Style Dynamics Control",
      Pantalla: 'Color de 7"',
      Joystick: "Asignable",
      Entradas: "Micrófono o guitarra",
      Bluetooth: "Compatible con Bluetooth Audio",
    },
    estado: "disponible",
    destacado: true,
    tags: ["teclado", "arranger", "workstation", "bluetooth"],
  },

  // --- EFECTOS Y PEDALERAS ---
  {
    id: "e1",
    slug: "nux-mg-30",
    nombre: "NUX MG-30",
    marca: "NUX",
    categoria: "efectos",
    imagenes: ["/productos-ref/nux-mg-30.webp"],
    descripcionCorta:
      'Pedalera multiefectos con modelado White-Box y pantalla color de 4".',
    descripcion:
      "Se ganó un lugar entre las pedaleras más elegidas por su calidad de sonido, lo fácil que es de usar y una plataforma que sirve tanto para practicar como para grabar o tocar en vivo.\n\nSi buscás una pedalera completa, con simulaciones de amplificadores de buen nivel y una interfaz que se entiende sin manual, es difícil de pasar por alto.",
    specs: {
      Modelado: "Tecnología White-Box TSAC-HD",
      Simulaciones: "Amplificadores y gabinetes",
      IR: "Respuestas a impulsos (IR) de terceros",
      Pantalla: 'Color de 4"',
      Extras: "Looper y caja de ritmos integrados",
      Interfaz: "De audio USB",
      Salidas: "Balanceadas",
    },
    estado: "disponible",
    destacado: true,
    tags: ["pedalera", "multiefectos", "looper", "interfaz-audio"],
  },
  {
    id: "e2",
    slug: "headrush-flex-prime",
    nombre: "HeadRush Flex Prime",
    marca: "HeadRush",
    categoria: "efectos",
    imagenes: ["/productos-ref/headrush-flex-prime.webp"],
    descripcionCorta:
      "Multiefectos compacto con pantalla táctil, clonado de amplificadores y acceso a la nube.",
    descripcion:
      "Toda la potencia de procesamiento de la serie Prime en un formato compacto, para guitarristas y bajistas que necesitan un equipo versátil para ensayo, escenario y grabación.\n\nLa pantalla táctil, el clonado de amplificadores y pedales, y el acceso a HeadRush Cloud la convierten en una herramienta para experimentar y armar tu propio sonido.",
    specs: {
      Pantalla: 'Táctil color de 4"',
      Modelos: "Más de 600 de amplificadores, gabinetes, micrófonos y efectos",
      Clonado: "De amplificadores y pedales",
      IR: "Compatible con IR de terceros",
      "Wi-Fi": "Para HeadRush Cloud",
      Looper: "Integrado",
      Interfaz: "De audio USB con reamp",
      Pedal: "De expresión con toe-switch",
      Bluetooth: "Sí",
    },
    estado: "disponible",
    destacado: true,
    tags: ["pedalera", "multiefectos", "clonado", "wifi", "looper"],
  },
  {
    id: "e3",
    slug: "electro-harmonix-bass-blogger",
    nombre: "Electro-Harmonix Bass Blogger",
    marca: "Electro-Harmonix",
    categoria: "efectos",
    imagenes: ["/productos-ref/electro-harmonix-bass-blogger.webp"],
    descripcionCorta:
      "Pedal de overdrive y fuzz para bajo, con dos modos de saturación.",
    descripcion:
      "Pensado para bajistas que quieren salir del sonido tradicional, desde una saturación leve con cuerpo hasta un fuzz agresivo y con mucha personalidad.\n\nLos dos modos permiten adaptarse tanto a líneas con más presencia como a sonidos extremos que cortan la mezcla sin perder el peso del instrumento.",
    specs: {
      Modos: "Dos de saturación: Overdrive y Fuzz",
      Controles: "Volume, Tone y Drive",
      Selector: "Rápido entre modos",
      Sonido: "Conserva el cuerpo del bajo en ambos modos",
      Construcción: "Robusta",
    },
    estado: "disponible",
    destacado: false,
    tags: ["pedal", "bajo", "overdrive", "fuzz"],
  },

  // --- AUDIO Y MICRÓFONOS ---
  {
    id: "a1",
    slug: "anleon-b1",
    nombre: "Anleon B1",
    marca: "Anleon",
    categoria: "audio",
    imagenes: ["/productos-ref/anleon-b1.webp"],
    descripcionCorta:
      "Micrófono inalámbrico UHF con hasta 100 metros de alcance.",
    descripcion:
      "Transmisión UHF estable y sonido claro para presentaciones en vivo, conferencias, iglesias y eventos.\n\nLa configuración es rápida y el alcance de hasta 100 metros te deja moverte con tranquilidad.",
    specs: {
      Transmisión: "Inalámbrica UHF",
      Alcance: "Hasta 100 metros",
      Receptor: "Salidas XLR y Plug 6,35 mm",
      Configuración: "Simple y rápida",
      Uso: "Ideal para aplicaciones vocales",
    },
    estado: "disponible",
    destacado: false,
    tags: ["microfono", "inalambrico", "uhf", "vivo"],
  },
  {
    id: "a2",
    slug: "yamaha-yh-e500",
    nombre: "Yamaha YH-E500",
    marca: "Yamaha",
    categoria: "audio",
    imagenes: ["/productos-ref/yamaha-yh-e500.webp"],
    descripcionCorta:
      "Auriculares Bluetooth con 38 horas de autonomía y micrófono integrado.",
    descripcion:
      "Diseñados para disfrutar la música con un sonido natural y equilibrado, en un formato cómodo para usar todos los días.\n\nSirven para escuchar música, ver películas, trabajar o atender llamadas sin depender de los cables, y también se pueden usar con cable de 3,5 mm.",
    specs: {
      Conexión: "Inalámbrica Bluetooth",
      Autonomía: "Hasta 38 horas",
      Micrófono: "Integrado para llamadas",
      Cable: "Uso opcional con cable de 3,5 mm",
      Diseño: "Liviano",
    },
    estado: "disponible",
    destacado: true,
    tags: ["auriculares", "bluetooth", "promocion"],
  },
];

export const DESTACADOS = PRODUCTOS.filter((p) => p.destacado);
