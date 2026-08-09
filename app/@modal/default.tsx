/**
 * Lo que se renderiza en el slot @modal cuando la ruta actual no es una
 * intercepción: o sea, en todo el sitio salvo el instante en que se abre la
 * vista rápida desde el catálogo.
 *
 * Es lo que hace que abrir /catalogo/[slug] directo o recargar con el modal
 * abierto muestre la ficha completa: sin intercepción no hay match en este
 * slot, cae acá, no se dibuja nada y abajo queda la página real.
 */
export default function ModalDefault() {
  return null;
}
