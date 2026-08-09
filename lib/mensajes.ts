import type { Producto } from "@/lib/types";
import { formatearPrecio } from "@/lib/formato";
import { waLink } from "@/lib/config";

/**
 * Voz única de los mensajes de WhatsApp de todo el sitio.
 *
 * Criterio: los escribe el cliente, no el comercio. Arrancan con "Hola Zona
 * Música!", tutean, y dicen qué está mirando la persona. Nada de plantillas
 * con corchetes ni tono de formulario automático: el vendedor tiene que
 * poder responder sin releer.
 */

export const MSJ_GENERAL = "Hola Zona Música! Vi la web y quería consultar por...";

export function msjProducto(producto: Producto): string {
  // Sin precio publicado, el mensaje queda con nombre y marca.
  const precio =
    producto.precio !== undefined ? `, a ${formatearPrecio(producto.precio)}` : "";
  return `Hola Zona Música! Vi ${producto.nombre} de ${producto.marca} en la web${precio}. ¿Sigue disponible?`;
}

export function msjProductoAPedido(producto: Producto): string {
  return `Hola Zona Música! Vi ${producto.nombre} de ${producto.marca} en la web y figura a pedido. ¿Cuánto tardaría en llegar?`;
}

export function msjProductoSinStock(producto: Producto): string {
  return `Hola Zona Música! Estoy buscando ${producto.nombre} de ${producto.marca}. Vi que no tienen stock ahora, ¿me avisan cuando entre?`;
}

export const MSJ_CUOTAS =
  "Hola Zona Música! Vi lo de las cuotas sin interés en la web y quería consultar cómo pagar con tarjeta.";

export const MSJ_NO_ENCONTRADO =
  "Hola Zona Música! No encontré lo que buscaba en el catálogo de la web, ¿me ayudan a conseguirlo?";

/** El mensaje correcto según el estado: quien consulta por algo sin stock no
    pregunta lo mismo que quien consulta por algo que está en la vidriera. */
export function linkWhatsAppProducto(producto: Producto): string {
  switch (producto.estado) {
    case "a-pedido":
      return waLink(msjProductoAPedido(producto));
    case "sin-stock":
      return waLink(msjProductoSinStock(producto));
    default:
      return waLink(msjProducto(producto));
  }
}
