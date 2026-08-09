"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";
import { Button } from "@/components/ui/Button";
import { IconGuitarra } from "@/components/ui/Icons";
import { PalabraRotativa } from "@/components/home/PalabraRotativa";
import { CUOTAS, textoRevendedorOficial, waLink } from "@/lib/config";
import { MSJ_GENERAL } from "@/lib/mensajes";
import { useIman } from "@/lib/ui/useIman";

/*
  Las categorías que rota el titular. Son las cuatro familias grandes del
  local; el texto accesible del <h1> expone siempre la primera (ver
  PalabraRotativa).
*/
const PALABRAS = ["guitarras", "bajos", "baterías", "teclados"];

/*
  El nombre accesible del <h1>, fijo, sin importar qué palabra se esté
  mostrando. Se deriva de PALABRAS[0] para que no puedan quedar
  desincronizados: la primera palabra de la lista es también la que renderiza
  el servidor, o sea la que indexan los buscadores.
*/
const TITULAR_ACCESIBLE = `Todo para tus ${PALABRAS[0]} en un solo lado.`;

/**
 * Franja de confianza: solo datos confirmados por el comercio.
 *
 * "Consultanos por WhatsApp" es la que sale: ya es el CTA primario de la
 * sección de arriba y el FAB la repite en cada página — es la que menos
 * información nueva aporta acá. Ser revendedor oficial es un dato que hoy
 * no aparece en ningún otro lado del hero.
 */
const CONFIANZA = [
  `${CUOTAS} cuotas sin interés`,
  "Local en el centro",
  "Lunes a sábado de 10 a 19",
  textoRevendedorOficial(),
];

/** Disco de cinco anillos concéntricos con un instrumento al centro.
    El tercer anillo va en rojo: una de las apariciones fijas del rojo. */
function HeroDisc() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px]">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="h-full w-full">
        {[48, 41, 34, 27, 20].map((r, i) => (
          <circle
            key={r}
            cx="50"
            cy="50"
            r={r}
            fill="none"
            stroke={i === 2 ? "var(--red)" : "var(--ring)"}
            strokeWidth={i === 2 ? 2.2 : 1.6}
          />
        ))}
        <circle cx="50" cy="50" r="14" fill="var(--art)" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <IconGuitarra className="h-16 w-16 text-ink sm:h-20 sm:w-20" />
      </div>
    </div>
  );
}

export function Hero() {
  const reduce = useReducedMotion();
  // El imán va solo en el CTA primario del hero: es el botón más importante
  // de la home. Ver el comentario de useIman sobre por qué no en todos.
  const ctaRef = useRef<HTMLDivElement>(null);
  useIman(ctaRef);

  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <section id="hero" className="scroll-mt-16 border-b border-line">
      <Container className="grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <motion.div
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.09 }}
        >
          <motion.div variants={item} transition={{ duration: 0.5 }}>
            <DataLabel className="mb-5 block text-red">
              Ciudad de Mendoza
            </DataLabel>
          </motion.div>

          <motion.h1
            variants={item}
            transition={{ duration: 0.5 }}
            className="type-h1 text-ink"
            // El nombre accesible va acá y no se arma con el contenido: la
            // palabra rota, y el nombre del encabezado no puede rotar con
            // ella (ver PalabraRotativa).
            aria-label={TITULAR_ACCESIBLE}
          >
            Todo para{" "}
            <br />
            tus <PalabraRotativa palabras={PALABRAS} />{" "}
            <br />
            en un solo <span className="text-red">lado</span>.
          </motion.h1>

          <motion.p
            variants={item}
            transition={{ duration: 0.5 }}
            className="mt-6 max-w-[46ch] text-muted"
          >
            Guitarras, baterías, teclados, efectos y audio en el centro de
            Mendoza. Mirá el catálogo, consultá por WhatsApp y llevate el
            sonido que buscás.
          </motion.p>

          <motion.div
            variants={item}
            transition={{ duration: 0.5 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <div ref={ctaRef}>
              <Button href="/#categorias" size="lg">
                Ver catálogo
              </Button>
            </div>
            <Button variant="secundaria" size="lg" href={waLink(MSJ_GENERAL)} external>
              Hablar por WhatsApp
            </Button>
          </motion.div>

          <motion.ul
            variants={item}
            transition={{ duration: 0.5 }}
            className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5"
          >
            {CONFIANZA.map((texto) => (
              <li key={texto} className="type-data text-muted">
                {texto}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 0.6, 0.3, 1] }}
        >
          <HeroDisc />
        </motion.div>
      </Container>
    </section>
  );
}
