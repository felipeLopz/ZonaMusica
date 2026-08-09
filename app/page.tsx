import { Hero } from "@/components/home/Hero";
import { Beneficios } from "@/components/home/Beneficios";
import { Categorias } from "@/components/home/Categorias";
import { Marcas } from "@/components/home/Marcas";
import { GuiaCTA } from "@/components/home/GuiaCTA";
import { Destacados } from "@/components/home/Destacados";
import { Financiacion } from "@/components/home/Financiacion";
import { Ubicacion } from "@/components/home/Ubicacion";
import { PuntosSeccion } from "@/components/home/PuntosSeccion";

export default function Home() {
  return (
    <main>
      {/* Solo en la home: es el único recorrido del sitio con secciones
          largas y distintas entre sí. Se esconde solo en mobile. */}
      <PuntosSeccion />
      <Hero />
      <Beneficios />
      <Categorias />
      <Marcas />
      <GuiaCTA />
      <Destacados />
      <Financiacion />
      <Ubicacion />
    </main>
  );
}
