"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { construirHref } from "@/lib/catalogo/url";
import {
  buscarSugerencias,
  construirIndice,
  MIN_CARACTERES_SUGERENCIA,
  type SugerenciaEntidad,
  type SugerenciaProducto,
} from "@/lib/catalogo/sugerencias";
import { PRODUCTOS } from "@/lib/data/productos";

/**
 * Toda la lógica del buscador, en un solo lugar, para los dos contextos
 * donde vive: el buscador de la página de catálogo y la celda desplegable
 * del header.
 *
 * Lo que comparten es casi todo —el índice, el combobox ARIA, la navegación
 * con flechas, el resaltado sobre texto acentuado, cerrar con Escape y con
 * clic afuera— y lo que cambia es solo qué pasa al confirmar:
 *
 * - En el catálogo, escribir actualiza `q` en la URL con debounce y el grid
 *   se refiltra abajo, en vivo. Enter solo adelanta ese mismo efecto.
 * - En el header no hay grid que refiltrar: escribir no navega a ningún
 *   lado, y Enter lleva a /catalogo con la búsqueda puesta.
 *
 * Esa diferencia entra por `alEscribir` y `alEnviar`. Elegir una sugerencia
 * navega igual en los dos casos, así que eso se queda acá.
 */

export type Opcion =
  | { kind: "entidad"; item: SugerenciaEntidad }
  | { kind: "producto"; item: SugerenciaProducto };

const SIN_PARAMS = new URLSearchParams();
const DEBOUNCE_SUGERENCIAS_MS = 200;

function hrefDeEntidad(e: SugerenciaEntidad): string {
  return e.tipo === "marca"
    ? construirHref("/catalogo", SIN_PARAMS, { marca: [e.nombre] })
    : construirHref("/catalogo", SIN_PARAMS, { cat: e.id });
}

/** El href al que lleva Enter sin ninguna sugerencia elegida. */
export function hrefDeBusqueda(valor: string): string {
  const texto = valor.trim();
  return texto ? construirHref("/catalogo", SIN_PARAMS, { q: texto }) : "/catalogo";
}

export function useBuscador({
  valorInicial,
  alEscribir,
  alEnviar,
  alCerrarPorSeleccion,
}: {
  valorInicial: string;
  /** Se llama en cada tecla. El catálogo lo usa para el debounce a la URL. */
  alEscribir?: (valor: string) => void;
  /** Enter sin sugerencia elegida. */
  alEnviar: (valor: string) => void;
  /** Después de elegir una sugerencia y navegar; el header cierra su fila. */
  alCerrarPorSeleccion?: () => void;
}) {
  const router = useRouter();

  const [valor, setValor] = useState(valorInicial);
  const [qSugerencias, setQSugerencias] = useState(valorInicial);
  const [abierto, setAbierto] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const idBase = useId();
  const idInput = `${idBase}-input`;
  const idListbox = `${idBase}-listbox`;
  const idOpcion = (i: number) => `${idBase}-opcion-${i}`;

  // El índice se arma UNA sola vez a partir de los datos, no en cada tecla.
  // Con 13 productos no se nota; con 500, sí.
  const indice = useMemo(() => construirIndice(PRODUCTOS), []);

  // Sincroniza si el valor cambia desde afuera: atrás/adelante del navegador,
  // o "Limpiar todo" borrando la búsqueda.
  useEffect(() => {
    setValor(valorInicial);
    setQSugerencias(valorInicial);
  }, [valorInicial]);

  // Debounce corto: solo redibuja el desplegable, no navega.
  useEffect(() => {
    const id = window.setTimeout(() => setQSugerencias(valor), DEBOUNCE_SUGERENCIAS_MS);
    return () => window.clearTimeout(id);
  }, [valor]);

  const resultado = useMemo(
    () => buscarSugerencias(qSugerencias, indice),
    [qSugerencias, indice],
  );

  const opciones: Opcion[] = useMemo(
    () => [
      ...resultado.entidades.map((item): Opcion => ({ kind: "entidad", item })),
      ...resultado.productos.map((item): Opcion => ({ kind: "producto", item })),
    ],
    [resultado],
  );

  // Cada sugerencia nueva arranca sin nada resaltado por teclado.
  useEffect(() => {
    setActiveIndex(-1);
  }, [resultado]);

  // Mantiene la opción activa a la vista si la lista scrollea.
  useEffect(() => {
    if (!abierto || activeIndex < 0) return;
    document.getElementById(idOpcion(activeIndex))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, abierto]);

  // Clic afuera cierra el desplegable sin tocar lo escrito.
  useEffect(() => {
    if (!abierto) return;
    function onPointerDown(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setAbierto(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [abierto]);

  function cerrarPopup() {
    setAbierto(false);
    setActiveIndex(-1);
  }

  function elegir(opcion: Opcion) {
    cerrarPopup();
    router.push(
      opcion.kind === "entidad"
        ? hrefDeEntidad(opcion.item)
        : `/catalogo/${opcion.item.producto.slug}`,
    );
    alCerrarPorSeleccion?.();
  }

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setValor(v);
    setAbierto(v.trim().length >= MIN_CARACTERES_SUGERENCIA);
    alEscribir?.(v);
  }

  function onFocus() {
    if (valor.trim().length >= MIN_CARACTERES_SUGERENCIA) setAbierto(true);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!abierto || opciones.length === 0) {
      if (e.key === "Enter") {
        e.preventDefault();
        cerrarPopup();
        alEnviar(valor);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, opciones.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, -1));
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0 && opciones[activeIndex]) {
          elegir(opciones[activeIndex]);
        } else {
          cerrarPopup();
          alEnviar(valor);
        }
        break;
      case "Escape":
        // Cierra el desplegable manteniendo el texto. No corta el evento si
        // no había nada abierto: así el Escape sigue subiendo hasta quien
        // corresponda (en el header, la fila que se cierra).
        if (abierto) {
          e.preventDefault();
          e.stopPropagation();
          cerrarPopup();
        }
        break;
      default:
        break;
    }
  }

  const mostrarPopup = abierto && qSugerencias.trim().length >= MIN_CARACTERES_SUGERENCIA;
  const anuncio = !mostrarPopup
    ? ""
    : resultado.hayResultados
      ? `${opciones.length} sugerencia${opciones.length === 1 ? "" : "s"}`
      : "Sin sugerencias para esa búsqueda";

  return {
    valor,
    setValor,
    resultado,
    opciones,
    activeIndex,
    setActiveIndex,
    mostrarPopup,
    anuncio,
    cerrarPopup,
    elegir,
    wrapperRef,
    inputRef,
    idInput,
    idListbox,
    idOpcion,
    /** Props del <input> que son iguales en los dos contextos. */
    propsInput: {
      id: idInput,
      ref: inputRef,
      type: "text" as const,
      role: "combobox" as const,
      "aria-expanded": mostrarPopup,
      "aria-controls": idListbox,
      "aria-autocomplete": "list" as const,
      "aria-activedescendant":
        activeIndex >= 0 ? idOpcion(activeIndex) : undefined,
      autoComplete: "off" as const,
      value: valor,
      onChange,
      onKeyDown,
      onFocus,
    },
  };
}
