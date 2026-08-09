"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { IconWhatsApp } from "@/components/ui/Icons";
import { waLink } from "@/lib/config";
import { MSJ_GENERAL } from "@/lib/mensajes";
import { useComparar } from "@/components/comparar/CompararProvider";

/** Botón flotante de WhatsApp: aparece después de 300px de scroll. */
export function WhatsAppFAB() {
  const [visible, setVisible] = useState(false);
  const pathname = usePathname();
  const { productos } = useComparar();

  // La barra del comparador ocupa todo el borde inferior y trae su propia
  // acción primaria: el FAB se esconde mientras está, igual que hace en la
  // ficha con la barra de precio. Dos botones fijos abajo se encimarían.
  const hayComparacion = productos.length > 0;

  // En la ficha de producto, la barra fija de mobile ya tiene su propio CTA:
  // el FAB se esconde ahí para no encimarse (en desktop no hay barra y sigue).
  const enFichaProducto = /^\/catalogo\/[^/]+$/.test(pathname);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && !hayComparacion && (
        <motion.a
          href={waLink(MSJ_GENERAL)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Consultar por WhatsApp"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ duration: 0.2 }}
          className={`fixed bottom-5 right-5 z-[70] h-14 w-14 items-center justify-center rounded-full bg-red-solid text-red-ink shadow-lg transition-transform duration-150 hover:scale-105 sm:bottom-7 sm:right-7 ${
            enFichaProducto ? "hidden lg:flex" : "flex"
          }`}
        >
          <IconWhatsApp className="h-7 w-7" />
        </motion.a>
      )}
    </AnimatePresence>
  );
}
