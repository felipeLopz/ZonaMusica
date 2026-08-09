import { ImageResponse } from "next/og";
import { NOMBRE } from "@/lib/config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${NOMBRE} — Instrumentos musicales en Mendoza`;

/**
 * OG del sitio, con la identidad del Lado B. Sin Alfa Slab One a propósito:
 * cargar la fuente en el edge suma latencia y un punto de falla, y acá el
 * peso visual lo aguantan el disco y la franja roja.
 */
export default function OpenGraphImage() {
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
        <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 72px" }}>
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
              MENDOZA · ARGENTINA
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 88,
                color: "#F5F5F7",
                lineHeight: 1.05,
                marginTop: 24,
              }}
            >
              {NOMBRE}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 30,
                color: "#8A8D94",
                marginTop: 28,
                maxWidth: 560,
                fontFamily: "Helvetica, Arial, sans-serif",
              }}
            >
              Guitarras, baterías, teclados, efectos y audio en el centro de
              Mendoza.
            </div>
          </div>

          {/* Disco de anillos concéntricos, con uno en rojo */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 340,
              height: 340,
              borderRadius: "50%",
              border: "2px solid #24262B",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 260,
                height: 260,
                borderRadius: "50%",
                border: "2px solid #24262B",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 180,
                  height: 180,
                  borderRadius: "50%",
                  border: "5px solid #E63946",
                }}
              >
                <div
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: "50%",
                    background: "#CE2436",
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Franja marquesina: el ancla visual de la marca */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 40,
            background: "#CE2436",
            color: "#FFFFFF",
            padding: "20px 72px",
            fontSize: 19,
            letterSpacing: 4,
            fontFamily: "monospace",
            whiteSpace: "nowrap",
          }}
        >
          <span>6 CUOTAS SIN INTERÉS</span>
          <span>·</span>
          <span>9 DE JULIO 899, MENDOZA</span>
          <span>·</span>
          <span>LUNES A SÁBADO DE 10 A 19</span>
        </div>
      </div>
    ),
    size,
  );
}
