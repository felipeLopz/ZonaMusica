import type { Metadata } from "next";
import { Alfa_Slab_One, Archivo, Space_Mono } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Grain } from "@/components/layout/Grain";
import { WhatsAppFAB } from "@/components/layout/WhatsAppFAB";
import { CompararProvider } from "@/components/comparar/CompararProvider";
import { BarraComparar } from "@/components/comparar/BarraComparar";
import { ConsultaProvider } from "@/components/consulta/ConsultaProvider";
import { AvisoProvider } from "@/components/ui/AvisoProvider";
import { FranjaDemo } from "@/components/layout/FranjaDemo";
import {
  CUOTAS,
  DIRECCION,
  ES_DEMO,
  horariosSchema,
  INSTAGRAM,
  NOMBRE,
  WHATSAPP_NUMERO,
} from "@/lib/config";
import { ROBOTS_DEMO, SITE_URL } from "@/lib/seo";

const alfa = Alfa_Slab_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-alfa",
  display: "swap",
});

const archivo = Archivo({
  // 700 lo usa la categoría activa del catálogo. Sin cargarlo, el navegador
  // resolvía font-bold con el peso más cercano o con negrita sintética.
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const spaceMono = Space_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${NOMBRE} — Instrumentos musicales en Mendoza`,
  description: `Guitarras, bajos, baterías, teclados, efectos y audio en el centro de Mendoza. ${CUOTAS} cuotas sin interés con tarjetas bancarizadas. Consultá por WhatsApp.`,
  // ⚠️ DEMO NO AUTORIZADA POR EL COMERCIO: noindex/nofollow a propósito.
  // Quitar este bloque "robots" cuando el sitio salga a producción (ver lib/seo.ts).
  robots: ROBOTS_DEMO,
  openGraph: {
    title: `${NOMBRE} — Instrumentos musicales en Mendoza`,
    description: `Guitarras, bajos, baterías, teclados, efectos y audio en el centro de Mendoza. ${CUOTAS} cuotas sin interés con tarjetas bancarizadas.`,
    locale: "es_AR",
    type: "website",
    siteName: NOMBRE,
  },
};

/*
  Anti-flash de tema: se ejecuta bloqueante en el <head>, antes del primer
  paint. Lee la preferencia guardada; si no hay, usa prefers-color-scheme
  (oscuro o sin información → Lado B).
*/
const themeInitScript = `(function(){try{var t=localStorage.getItem("zm-theme");if(t!=="a"&&t!=="b"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"a":"b"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="b"}})()`;

// Sin email: el comercio no publica uno.
const schemaMusicStore = {
  "@context": "https://schema.org",
  "@type": "MusicStore",
  name: NOMBRE,
  telephone: `+${WHATSAPP_NUMERO}`,
  sameAs: [INSTAGRAM],
  address: {
    "@type": "PostalAddress",
    streetAddress: DIRECCION,
    addressLocality: "Mendoza",
    addressRegion: "Mendoza",
    addressCountry: "AR",
  },
  openingHoursSpecification: horariosSchema(),
};

/**
 * `modal` es el slot paralelo de la vista rápida (app/@modal). Fuera de una
 * navegación interceptada devuelve null vía app/@modal/default.tsx, así que
 * en la mayoría de las páginas no agrega nada al DOM.
 */
export default function RootLayout({
  children,
  modal,
}: Readonly<{ children: React.ReactNode; modal: React.ReactNode }>) {
  return (
    <html
      lang="es-AR"
      suppressHydrationWarning
      className={`${alfa.variable} ${archivo.variable} ${spaceMono.variable}`}
      /*
        El alto de la franja de demo, en un solo lugar: lo leen el padding del
        body, la propia franja y el offset del header sticky. Con ES_DEMO en
        false vale 0px y todo vuelve solo a su posición, sin tocar nada más.
      */
      style={{ "--franja-demo-h": ES_DEMO ? "32px" : "0px" } as React.CSSProperties}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMusicStore) }}
        />
      </head>
      <body>
        <ThemeProvider>
          <MotionConfig reducedMotion="user">
            {/* AvisoProvider envuelve a los dos: tanto el comparador como la
                consulta le mandan avisos, así que tiene que existir antes. */}
            <AvisoProvider>
              <CompararProvider>
                <ConsultaProvider>
                  <FranjaDemo />
                  <Header />
                  {children}
                  <Footer />
                  <WhatsAppFAB />
                  {/* Va último en el flujo: además de la barra fija renderiza
                      el espaciador que evita que tape el pie de cualquier página. */}
                  <BarraComparar />
                  {/* Va acá, casi al final, siguiendo el orden de capas: por
                      encima de todos los fijos del sitio y por debajo del grano,
                      que es la textura que cubre todo (ver NOTAS.md). */}
                  {modal}
                  <Grain />
                </ConsultaProvider>
              </CompararProvider>
            </AvisoProvider>
          </MotionConfig>
        </ThemeProvider>
      </body>
    </html>
  );
}
