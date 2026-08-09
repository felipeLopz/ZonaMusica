import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { GuiaWizard } from "@/components/guia/GuiaWizard";
import { CATALOGO_CON_PRECIOS } from "@/lib/catalogo/filtros";
import type { ParamsEntrada } from "@/lib/catalogo/url";
import { categoriaDe, parseRespuestasGuia } from "@/lib/guia/preguntas";
import { getCategoria } from "@/lib/data/categorias";
import { NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO, SITE_URL } from "@/lib/seo";

type SearchParamsProp = Promise<ParamsEntrada>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParamsProp;
}): Promise<Metadata> {
  const respuestas = parseRespuestasGuia(await searchParams, CATALOGO_CON_PRECIOS);
  const categoria = respuestas.que ? categoriaDe(respuestas.que) : null;
  const nombreCategoria = categoria ? getCategoria(categoria)?.nombre : null;

  const title = nombreCategoria
    ? `Guía de compra: ${nombreCategoria} · ${NOMBRE}`
    : `Guía de compra · ${NOMBRE}`;
  const description = nombreCategoria
    ? `Te ayudamos a elegir ${nombreCategoria.toLowerCase()} según tu experiencia y para qué lo vas a usar.`
    : `Contestá tres preguntas cortas y te recomendamos dos o tres modelos concretos del catálogo de ${NOMBRE}.`;

  return {
    title,
    description,
    // Mantiene el noindex de la demo (ver lib/seo.ts para el motivo).
    robots: ROBOTS_DEMO,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_AR",
      siteName: NOMBRE,
      url: `${SITE_URL}/guia`,
    },
  };
}

export default async function GuiaPage({
  searchParams,
}: {
  searchParams: SearchParamsProp;
}) {
  // Leer searchParams acá (no solo en generateMetadata) fuerza el render
  // dinámico de toda la ruta y le da a GuiaWizard un valor inicial ya
  // resuelto — mismo criterio que valorInicial en BuscadorInput. Sin esto,
  // el primer pintado dependía enteramente de useSearchParams() del lado
  // del cliente: comprobado que eso duplica el contenido del resultado al
  // entrar directo por un enlace con las respuestas ya en la URL (el caso
  // real de "el vendedor manda el link armado por WhatsApp").
  const respuestasIniciales = parseRespuestasGuia(await searchParams, CATALOGO_CON_PRECIOS);

  return (
    <main>
      <Container className="py-12 sm:py-16">
        <GuiaWizard respuestasIniciales={respuestasIniciales} />
      </Container>
    </main>
  );
}
