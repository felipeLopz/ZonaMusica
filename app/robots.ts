import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * ⚠️ MODO DEMO: bloquea el sitio entero.
 *
 * Es una demo no autorizada por el comercio, así que no puede indexarse.
 * Esto acompaña al `robots: noindex` de cada página (ver lib/seo.ts):
 * el meta evita que se indexe lo que ya fue rastreado, este archivo evita
 * el rastreo. Los dos tienen que cambiar juntos al publicar.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", disallow: "/" }],
  };

  /* ===========================================================
     VERSIÓN DE PRODUCCIÓN — descomentar al publicar el sitio.
     Junto con esto hay que:
       1. quitar `robots: ROBOTS_DEMO` de las páginas (o vaciar
          ROBOTS_DEMO en lib/seo.ts, que las alimenta a todas)
       2. poner el dominio real en SITE_URL
     ===========================================================
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
  */
}
