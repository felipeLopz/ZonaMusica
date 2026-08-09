"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type Theme = "a" | "b";

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readDomTheme(): Theme {
  if (typeof document === "undefined") return "b";
  return document.documentElement.dataset.theme === "a" ? "a" : "b";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  // El script inline del <head> ya aplicó data-theme antes del primer paint;
  // acá solo leemos ese valor como estado inicial.
  const [theme, setTheme] = useState<Theme>(readDomTheme);
  const animTimeout = useRef<number | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    localStorage.setItem("zm-theme", theme);

    // meta theme-color sincronizado con el fondo del tema activo
    const bg = getComputedStyle(root).getPropertyValue("--bg").trim();
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = bg;
  }, [theme]);

  useEffect(() => {
    return () => {
      if (animTimeout.current !== null) window.clearTimeout(animTimeout.current);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    // La transición global de colores solo vive durante el cambio de tema,
    // para no pisar las duraciones cortas de los hovers.
    root.classList.add("theme-anim");
    if (animTimeout.current !== null) window.clearTimeout(animTimeout.current);
    animTimeout.current = window.setTimeout(() => {
      root.classList.remove("theme-anim");
    }, 420);

    setTheme((t) => (t === "a" ? "b" : "a"));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme debe usarse dentro de <ThemeProvider>");
  return ctx;
}
