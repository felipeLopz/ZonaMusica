import type { NextConfig } from "next";

/**
 * ⚠️ MODO DEMO — TERCERA CAPA DE BLOQUEO.
 *
 * La cabecera `X-Robots-Tag` va sobre TODAS las respuestas, no solo sobre el
 * HTML. Eso cubre lo que el `<meta name="robots">` no alcanza:
 *
 *  - las imágenes de `/public` (hoy, las fotos de referencia de terceros que
 *    están en /productos-ref, que según fotos-referencia.md no deberían
 *    publicarse)
 *  - los assets de `/_next`
 *  - `sitemap.xml` y cualquier otra respuesta que no sea una página
 *
 * Un `<meta>` solo existe dentro de un documento HTML; una imagen indexada en
 * Google Imágenes no tiene dónde llevarlo. La cabecera sí.
 *
 * Las tres capas que hoy bloquean la demo, y que hay que sacar JUNTAS el día
 * que el comercio autorice publicar (ver DEPLOY.md):
 *   1. este `headers()`
 *   2. `ROBOTS_DEMO` en lib/seo.ts (el meta de cada página)
 *   3. `app/robots.ts` (el Disallow que frena el rastreo)
 */
const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Todas las rutas, incluidos assets estáticos e imágenes.
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive, nosnippet, noimageindex",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
