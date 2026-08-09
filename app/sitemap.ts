import type { MetadataRoute } from "next";
import { PRODUCTOS } from "@/lib/data/productos";
import { CATEGORIAS } from "@/lib/data/categorias";
import { SITE_URL } from "@/lib/seo";

/**
 * Sitemap generado desde los datos: agregar un producto o una categoría lo
 * incluye acá sin tocar este archivo.
 *
 * Nota: mientras la demo esté con noindex y robots.ts bloqueando todo, este
 * sitemap no lo va a leer ningún buscador. Queda listo para el día que se
 * publique.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const institucionales: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/catalogo`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/marcas`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/guia`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contacto`, changeFrequency: "yearly", priority: 0.6 },
    /* Prioridad baja: son el final de un recorrido, no puertas de entrada, y
       no tienen contenido propio que indexar —lo que muestran depende de lo
       que haya elegido cada visitante. Van igual para que el mapa liste todas
       las rutas que existen. */
    { url: `${SITE_URL}/consulta`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/comparar`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const categorias: MetadataRoute.Sitemap = CATEGORIAS.map((c) => ({
    url: `${SITE_URL}/catalogo?cat=${c.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productos: MetadataRoute.Sitemap = PRODUCTOS.map((p) => ({
    url: `${SITE_URL}/catalogo/${p.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...institucionales, ...categorias, ...productos];
}
