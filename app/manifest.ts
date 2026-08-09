import type { MetadataRoute } from "next";
import { CIUDAD, NOMBRE } from "@/lib/config";

/**
 * Colores del manifest: los del Lado B, que es el tema por defecto cuando
 * el sistema no informa preferencia. Son los mismos hex que --bg y --red-solid
 * de globals.css; si cambian los tokens, hay que actualizarlos acá (el
 * manifest se genera en build y no puede leer CSS).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${NOMBRE} — Instrumentos musicales en ${CIUDAD}`,
    short_name: NOMBRE,
    description:
      "Guitarras, bajos, baterías, teclados, efectos y audio en el centro de Mendoza. 6 cuotas sin interés con tarjetas bancarizadas.",
    start_url: "/",
    display: "standalone",
    background_color: "#0D0E10",
    theme_color: "#0D0E10",
    lang: "es-AR",
    categories: ["shopping", "music"],
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
