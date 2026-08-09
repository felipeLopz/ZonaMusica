"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/layout/Logo";
import { VinylThemeToggle } from "@/components/layout/VinylThemeToggle";
import { BotonConsulta } from "@/components/consulta/BotonConsulta";
import { BuscadorHeader } from "@/components/layout/BuscadorHeader";
import { ATTR_BUSCADOR_CATALOGO } from "@/components/catalogo/BuscadorInput";
import { useTheme } from "@/components/theme/ThemeProvider";
import { IconBuscar } from "@/components/ui/Icons";

/**
 * Header de celdas divididas.
 *
 * Deja de ser una barra con cosas flotando y pasa a ser una fila de celdas
 * separadas por líneas de 1px, el mismo lenguaje que la grilla de
 * categorías, la de marcas y la tabla del comparador. El header deja de ser
 * una pieza aparte y pasa a ser parte del sistema.
 *
 * Los bordes de celda van en --line: son divisores decorativos, no delimitan
 * un control. (El borde del input del buscador sí va en --muted, que es lo
 * que corresponde a un control — está cerrado en NOTAS.md.)
 */

const NAV = [
  { label: "Catálogo", href: "/catalogo" },
  { label: "Marcas", href: "/marcas" },
  { label: "Guía", href: "/guia" },
  { label: "Contacto", href: "/contacto" },
];

/** Alto de la fila de celdas. */
const ALTO = "h-16";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [buscarOpen, setBuscarOpen] = useState(false);
  const { theme } = useTheme();
  const pathname = usePathname();
  const celdaBuscarRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const devolverFocoRef = useRef(false);

  /*
    En /catalogo la celda no despliega nada: el buscador de la página ya está
    ahí, y tener dos visibles a la vez se ve inconcluso. La celda pasa a ser
    un atajo al que ya existe.
  */
  const enCatalogo = pathname === "/catalogo";

  const cerrarBuscar = useCallback(() => setBuscarOpen(false), []);

  // Nunca los dos abiertos: abrir uno cierra el otro.
  const alternarBuscar = useCallback(() => {
    if (enCatalogo) {
      /*
        El catálogo monta DOS buscadores: el de la barra lateral de desktop y
        el de la hoja de filtros de mobile. Solo uno está visible según el
        ancho, así que hay que buscar ese y no el primero del DOM —
        getClientRects vacío significa display:none en algún ancestro.
      */
      const input = Array.from(
        document.querySelectorAll<HTMLElement>(`[${ATTR_BUSCADOR_CATALOGO}]`),
      ).find((el) => el.getClientRects().length > 0);

      if (input) {
        // scrollIntoView antes del foco, y el foco con preventScroll: el
        // scroll suave lo maneja el navegador y no se lo pisa el foco.
        input.scrollIntoView({ behavior: "smooth", block: "center" });
        input.focus({ preventScroll: true });
        return;
      }
    }
    setMenuOpen(false);
    setBuscarOpen((v) => !v);
  }, [enCatalogo]);

  const alternarMenu = useCallback(() => {
    setBuscarOpen(false);
    setMenuOpen((v) => !v);
  }, []);

  // Cambiar de ruta cierra lo que haya quedado abierto.
  useEffect(() => {
    setBuscarOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  // Bloquea el scroll del body mientras el menú mobile está abierto
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  /*
    Escape cierra la barra y devuelve el foco a la celda. Escucha en el
    documento porque el foco puede estar en el input, en una sugerencia o en
    la ×: en todos los casos tiene que cerrar.

    El hook del buscador frena el Escape que cierra el desplegable
    (stopPropagation), así que el primero cierra las sugerencias y el segundo
    la barra.
  */
  useEffect(() => {
    if (!buscarOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setBuscarOpen(false);
      // No se puede enfocar acá: con la celda todavía abierta, el botón que
      // hay que enfocar no está montado (en su lugar está el input). Se marca
      // la intención y la resuelve el efecto de abajo, ya con el botón en el DOM.
      devolverFocoRef.current = true;
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [buscarOpen]);

  /*
    Devuelve el foco a la celda después de que React remonta el botón.

    Solo cuando el cierre vino del teclado (Escape): si alguien cerró con el
    mouse, el foco no tiene por qué saltar a ningún lado.
  */
  useEffect(() => {
    if (buscarOpen || !devolverFocoRef.current) return;
    devolverFocoRef.current = false;
    celdaBuscarRef.current?.focus({ preventScroll: true });
  }, [buscarOpen]);

  /*
    Clic afuera del header cierra la barra.

    Va contra el <header> entero y no contra la celda: tocar la celda de
    Buscar sería "afuera" de sí misma, y el clic la cerraría acá para que el
    onClick la vuelva a abrir en el mismo gesto — quedaría trabada.
  */
  useEffect(() => {
    if (!buscarOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setBuscarOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [buscarOpen]);

  const activo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      ref={headerRef}
      /*
        z-[72] solo mientras la barra está abierta: por encima del FAB (70),
        que si no le pasa por arriba a las sugerencias. El resto del tiempo
        vuelve a 50, que es lo que deja que la hoja de filtros (60) tape el
        header como corresponde. Ver el mapa de capas en NOTAS.md.

        En /catalogo —la única página con hoja de filtros— la barra nunca se
        abre, así que los dos estados no pueden cruzarse.
      */
      // El offset sale de la variable de la franja de demo, no de un número
      // escrito a mano: con ES_DEMO en false vale 0px y el header vuelve solo
      // al borde superior.
      className={`sticky top-[var(--franja-demo-h,0px)] border-b border-line bg-bg ${buscarOpen ? "z-[72]" : "z-50"}`}
    >
      <div
        id="celda-buscar"
        className={`relative mx-auto flex ${ALTO} w-full max-w-[1200px] items-stretch`}
      >
        <Celda className="shrink-0 px-5 sm:px-6">
          <Logo />
        </Celda>

        {/* Ancho natural: las celdas de navegación no se estiran ni se
            achican nunca. El espacio sobrante lo maneja el hueco de al lado,
            que es de donde come la barra de búsqueda al expandirse. */}
        <nav aria-label="Principal" className="hidden min-w-0 lg:block">
          <ul className="flex h-full items-stretch">
            {NAV.map((item) => (
              <li key={item.label} className="flex">
                <CeldaNav href={item.href} activo={activo(item.href)}>
                  {item.label}
                </CeldaNav>
              </li>
            ))}
          </ul>
        </nav>

        {/*
          El hueco vacío entre la navegación y el buscador. Es el que cede su
          espacio cuando la barra se expande: los dos animan su flex-grow a la
          vez —este de 1 a 0, la celda de buscar de 0 a 1— así que la suma no
          cambia y ninguna otra celda se mueve.
        */}
        <div
          aria-hidden="true"
          data-colapsado={buscarOpen ? "" : undefined}
          className="hueco-buscar border-r border-line"
        />

        <div
          data-abierto={buscarOpen ? "" : undefined}
          className="celda-buscar flex items-center border-r border-line bg-bg"
        >
          {buscarOpen ? (
            <BuscadorHeader abierto={buscarOpen} alCerrar={cerrarBuscar} />
          ) : (
            <button
              ref={celdaBuscarRef}
              type="button"
              onClick={alternarBuscar}
              aria-expanded={enCatalogo ? undefined : false}
              aria-controls={enCatalogo ? undefined : "celda-buscar"}
              aria-label={enCatalogo ? "Ir al buscador del catálogo" : undefined}
              className="celda-accion flex h-full min-w-[44px] items-center gap-2 px-4 sm:px-5"
            >
              <IconBuscar className="h-[18px] w-[18px] shrink-0" />
              <span className="hidden text-[13px] font-medium uppercase tracking-[0.08em] lg:inline">
                Buscar
              </span>
            </button>
          )}
        </div>

        <Celda className="shrink-0 px-3 sm:px-4">
          <VinylThemeToggle size={34} />
        </Celda>

        {/* En desktop es la última celda y no lleva línea; en mobile la sigue
            la hamburguesa, así que ahí sí la necesita. */}
        <Celda className="shrink-0 px-2 sm:px-3 lg:border-r-0">
          <BotonConsulta />
        </Celda>

        <Celda className="shrink-0 lg:hidden" ultima>
          <button
            type="button"
            onClick={alternarMenu}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            className="celda-accion flex h-full min-w-[44px] flex-col items-center justify-center gap-[5px] px-4"
          >
            <span
              className={`h-[2px] w-5 bg-ink transition-transform duration-200 ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`}
            />
            <span
              className={`h-[2px] w-5 bg-ink transition-opacity duration-200 ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`h-[2px] w-5 bg-ink transition-transform duration-200 ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`}
            />
          </button>
        </Celda>
      </div>

      {/* Menú mobile a pantalla completa */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-16 z-40 flex flex-col bg-bg lg:hidden"
          >
            <nav aria-label="Principal móvil" className="flex-1 px-5 pt-10">
              <ul className="flex flex-col gap-6">
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.label}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.05 * i }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="font-display text-[32px] leading-tight text-ink transition-colors duration-150 hover:text-red"
                    >
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="flex items-center border-t border-line px-5 py-8">
              <div className="flex items-center gap-5">
                <VinylThemeToggle size={76} />
                <span className="type-data text-muted" suppressHydrationWarning>
                  {theme === "a" ? "Tema claro" : "Tema oscuro"}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/** Celda del header: borde derecho de 1px salvo la última. */
function Celda({
  children,
  className = "",
  ultima = false,
}: {
  children: React.ReactNode;
  className?: string;
  ultima?: boolean;
}) {
  return (
    <div
      className={`flex items-center ${ultima ? "" : "border-r border-line"} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Celda de navegación. El hover pinta la celda entera, no solo el texto: es
 * lo que hace que se lea como una grilla y no como una lista de enlaces.
 */
function CeldaNav({
  href,
  activo,
  children,
}: {
  href: string;
  activo: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={activo ? "page" : undefined}
      className={`celda-accion relative flex h-full items-center border-r border-line px-5 text-[13px] font-medium uppercase tracking-[0.08em] xl:px-6 ${
        activo ? "text-ink" : "text-muted"
      }`}
    >
      {children}
      {/* La marca de activo va DENTRO de la celda, apoyada en su borde
          inferior: es de la celda, no del texto. */}
      {activo && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[2px] bg-red"
        />
      )}
    </Link>
  );
}
