import { Marquee } from "@/components/ui/Marquee";
import { CUOTAS, DIRECCION, textoRevendedorOficial } from "@/lib/config";

// Solo datos confirmados por el comercio (ver NOTAS.md).
const BENEFICIOS = [
  `${CUOTAS} cuotas sin interés`,
  `${DIRECCION}, Mendoza`,
  "Lunes a sábado de 10 a 19",
  textoRevendedorOficial(),
  "Yamaha",
  "Takamine",
  "Pearl",
  "Squier",
  "NUX",
];

export function Beneficios() {
  return <Marquee items={BENEFICIOS} />;
}
