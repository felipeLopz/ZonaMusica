"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Entrada estándar de secciones: fade + 20px de subida al entrar en
 * viewport. Con prefers-reduced-motion queda solo el fade (lo maneja
 * MotionConfig reducedMotion="user" en el layout, acá lo reforzamos
 * anulando el desplazamiento).
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 0.6, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
