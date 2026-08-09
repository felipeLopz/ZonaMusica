"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { ProductCard } from "@/components/ui/ProductCard";
import { DESTACADOS } from "@/lib/data/productos";

export function Destacados() {
  const reduce = useReducedMotion();

  return (
    <section id="destacados" className="scroll-mt-16 border-b border-line">
      <Container className="py-16 sm:py-20">
        <Reveal>
          <SectionHeading
            eyebrow="Selección"
            title="Destacados del mes"
            verTodoHref="/catalogo"
          />
        </Reveal>

        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          transition={{ staggerChildren: 0.08 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {DESTACADOS.map((producto) => (
            <motion.li
              key={producto.id}
              variants={{
                hidden: { opacity: 0, y: reduce ? 0 : 20 },
                show: { opacity: 1, y: 0 },
              }}
              transition={{ duration: 0.5 }}
            >
              <ProductCard producto={producto} />
            </motion.li>
          ))}
        </motion.ul>
      </Container>
    </section>
  );
}
