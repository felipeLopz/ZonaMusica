import { ImageResponse } from "next/og";

// El logo: disco visto de frente, anillo rojo y punto rojo al centro,
// sobre el fondo del Lado B. Colores del tema copiados a mano porque el
// ícono se genera en build y no puede leer las variables CSS.
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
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
        }}
      >
        <div
          style={{
            width: 340,
            height: 340,
            borderRadius: "50%",
            border: "38px solid #E63946",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{ width: 92, height: 92, borderRadius: "50%", background: "#E63946" }}
          />
        </div>
      </div>
    ),
    size,
  );
}
