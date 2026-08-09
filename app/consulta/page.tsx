import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";
import { PaginaConsulta } from "@/components/consulta/PaginaConsulta";
import { NOMBRE } from "@/lib/config";
import { ROBOTS_DEMO } from "@/lib/seo";

/**
 * La consulta a pantalla completa. El panel lateral quedó para armar y
 * revisar la lista; acá se completan los datos y se manda.
 *
 * La página es un cascarón de servidor: todo lo que necesita estado —la
 * lista, el formulario— vive en PaginaConsulta, que es cliente. Así el
 * encabezado y la metadata se renderizan en el servidor igual que en el
 * resto del sitio.
 */
export const metadata: Metadata = {
  title: `Enviar mi consulta · ${NOMBRE}`,
  description:
    "Revisá los productos que elegiste, dejanos tus datos y mandanos la consulta completa por WhatsApp en un solo mensaje.",
  // Mantiene el noindex de la demo (ver lib/seo.ts). Además esta página no
  // tiene contenido propio que indexar: lo que muestra es la lista de cada
  // visitante.
  robots: ROBOTS_DEMO,
};

export default function ConsultaPage() {
  return (
    <main>
      <Container className="py-10 sm:py-14">
        <div className="mb-10">
          <DataLabel className="mb-3 block text-red">Consulta</DataLabel>
          <h1 className="type-h1 text-ink">Mandanos tu consulta</h1>
          <p className="mt-4 max-w-[52ch] text-muted">
            Revisá lo que elegiste y dejanos tus datos. Te contestamos por
            WhatsApp con precios y disponibilidad.
          </p>
        </div>

        <PaginaConsulta />
      </Container>
    </main>
  );
}
