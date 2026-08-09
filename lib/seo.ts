import type { Metadata } from "next";

/**
 * ⚠️ DEMO NO AUTORIZADA POR EL COMERCIO.
 * Todas las páginas del sitio aplican noindex/nofollow. Quitar SOLO cuando
 * el comercio apruebe la publicación (ver también app/robots.ts).
 */
export const ROBOTS_DEMO: Metadata["robots"] = { index: false, follow: false };

// ⚠️ Placeholder: dominio de la demo. Reemplazar por el dominio real antes
// de publicar. Lo usan el sitemap, las imágenes OG y los metadatos canónicos.
export const SITE_URL = "https://zona-musica-demo.vercel.app";
