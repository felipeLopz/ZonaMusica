import { ImageResponse } from "next/og";
import { PRODUCTOS } from "@/lib/data/productos";
import { getProductoPorSlug, ESTADO_CORTO } from "@/lib/producto";
import { formatearPrecio } from "@/lib/formato";
import { NOMBRE } from "@/lib/config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Producto de Zona Música";

export function generateStaticParams() {
  return PRODUCTOS.map((p) => ({ slug: p.slug }));
}

/** OG por producto: nombre, marca y precio sobre la identidad del Lado B. */
export default async function ProductoOgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const producto = getProductoPorSlug(slug);

  if (!producto) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0D0E10",
            color: "#F5F5F7",
            fontSize: 56,
            fontFamily: "Georgia, serif",
          }}
        >
          {NOMBRE}
        </div>
      ),
      size,
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0D0E10",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 72px",
            gap: 48,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                letterSpacing: 6,
                color: "#E63946",
                fontFamily: "monospace",
              }}
            >
              {producto.marca.toUpperCase()}
            </div>

            <div
              style={{
                display: "flex",
                fontSize: producto.nombre.length > 24 ? 62 : 76,
                color: "#F5F5F7",
                lineHeight: 1.05,
                marginTop: 20,
                maxWidth: 620,
              }}
            >
              {producto.nombre}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 20,
                marginTop: 32,
              }}
            >
              <span
                style={{
                  display: "flex",
                  fontSize: producto.precio !== undefined ? 46 : 30,
                  color: producto.precio !== undefined ? "#F5F5F7" : "#8A8D94",
                  fontFamily: "monospace",
                }}
              >
                {producto.precio !== undefined
                  ? formatearPrecio(producto.precio)
                  : "Consultar precio"}
              </span>
              {producto.estado !== "disponible" && (
                <span
                  style={{
                    display: "flex",
                    fontSize: 18,
                    letterSpacing: 4,
                    color: "#FFFFFF",
                    background: "#CE2436",
                    padding: "10px 16px",
                    fontFamily: "monospace",
                  }}
                >
                  {ESTADO_CORTO[producto.estado].toUpperCase()}
                </span>
              )}
            </div>
          </div>

          {/* Marco cuadrado, como la tapa de disco de las tarjetas */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 330,
              height: 330,
              background: "#1B1E23",
              border: "1px solid #24262B",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 190,
                height: 190,
                borderRadius: "50%",
                border: "5px solid #E63946",
              }}
            >
              <div
                style={{ width: 62, height: 62, borderRadius: "50%", background: "#CE2436" }}
              />
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#CE2436",
            color: "#FFFFFF",
            padding: "18px 72px",
            fontSize: 20,
            letterSpacing: 5,
            fontFamily: "monospace",
          }}
        >
          <span>{NOMBRE.toUpperCase()}</span>
          <span>MENDOZA · CONSULTÁ POR WHATSAPP</span>
        </div>
      </div>
    ),
    size,
  );
}
