import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/ui/Container";
import { DataLabel } from "@/components/ui/DataLabel";
import {
  CIUDAD,
  CUOTAS,
  DIRECCION,
  INSTAGRAM,
  NOMBRE,
  waLink,
} from "@/lib/config";
import { MSJ_GENERAL } from "@/lib/mensajes";

const COLUMNAS = [
  {
    titulo: "Tienda",
    links: [
      { label: "Catálogo completo", href: "/catalogo" },
      { label: "Guía de compra", href: "/guia" },
      { label: "Marcas", href: "/marcas" },
      { label: "Guitarras", href: "/catalogo?cat=guitarras" },
      { label: "Efectos y pedaleras", href: "/catalogo?cat=efectos" },
      { label: "Audio y micrófonos", href: "/catalogo?cat=audio" },
    ],
  },
  {
    titulo: "El local",
    links: [{ label: "Contacto y horarios", href: "/contacto" }],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-[28ch] text-[14px] text-muted">
            Instrumentos musicales y audio en el centro de Mendoza.{" "}
            {CUOTAS} cuotas sin interés con tarjetas bancarizadas.
          </p>
        </div>

        {COLUMNAS.map((col) => (
          <nav key={col.titulo} aria-label={col.titulo}>
            <DataLabel className="mb-4 block text-muted">{col.titulo}</DataLabel>
            <ul className="flex flex-col gap-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-[14px] text-ink transition-colors duration-150 hover:text-red"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <DataLabel className="mb-4 block text-muted">Contacto</DataLabel>
          <ul className="flex flex-col gap-2.5 text-[14px]">
            <li className="text-ink">
              {DIRECCION}, {CIUDAD}
            </li>
            <li>
              <a
                href={waLink(MSJ_GENERAL)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink transition-colors duration-150 hover:text-red"
              >
                WhatsApp
              </a>
            </li>
            <li>
              <a
                href={INSTAGRAM}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink transition-colors duration-150 hover:text-red"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col items-start justify-between gap-2 py-5 sm:flex-row sm:items-center">
          <DataLabel className="text-muted">
            © {new Date().getFullYear()} {NOMBRE} · Mendoza, Argentina
          </DataLabel>
          <DataLabel className="text-muted">
            Lado A / Lado B — elegí tu tema con el vinilo
          </DataLabel>
        </Container>
      </div>
    </footer>
  );
}
