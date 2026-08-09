/**
 * Utilidades de URL puras, sin React. Las usan tanto los Server Components
 * (para construir <a href> reales, ej. categorías y paginación) como el
 * hook de cliente useFiltrosUrl (para router.replace). Un solo algoritmo
 * de "aplicar cambios a los searchParams actuales" para los dos mundos.
 */

export type ParamsEntrada = Record<string, string | string[] | undefined>;

export type CambiosParams = Record<string, string | string[] | null | undefined>;

/**
 * Los searchParams de Next admiten la misma clave repetida. Para los
 * parámetros de valor único nos quedamos siempre con el primero, en vez de
 * romper o concatenar.
 */
export function primerValor(
  valor: string | string[] | undefined,
): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/** searchParams de Next (objeto plano) → URLSearchParams estándar. */
export function objetoAParams(sp: ParamsEntrada): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(sp)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) params.append(key, v);
    } else {
      params.append(key, value);
    }
  }
  return params;
}

/**
 * Aplica `cambios` sobre los params actuales y devuelve el href resultante.
 * value === null/undefined borra la clave; value === "" también la borra
 * (evita ?q= vacío colgando en la URL). Cambiar cualquier filtro resetea
 * "pagina" a 1, salvo que el propio cambio sea de "pagina".
 */
export function construirHref(
  pathname: string,
  actuales: URLSearchParams,
  cambios: CambiosParams,
): string {
  const params = new URLSearchParams(actuales.toString());

  for (const [key, value] of Object.entries(cambios)) {
    params.delete(key);
    if (value === null || value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) if (v !== "") params.append(key, v);
    } else if (value !== "") {
      params.set(key, value);
    }
  }

  if (!("pagina" in cambios)) params.delete("pagina");

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}
