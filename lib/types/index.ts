export type CategoriaId =
  | "guitarras"
  | "efectos"
  | "baterias"
  | "audio"
  | "bajos"
  | "teclados";

export type EstadoProducto = "disponible" | "a-pedido" | "sin-stock";

export type Producto = {
  id: string;
  slug: string;
  nombre: string;
  marca: string;
  categoria: CategoriaId;
  /** El comercio no publica precios: sin este campo la UI muestra
      "Consultar precio". Si algún día se cargan precios, el filtro y el
      orden por precio aparecen solos (se derivan de los datos). */
  precio?: number;
  precioAnterior?: number;
  imagenes: string[];
  descripcionCorta: string;
  descripcion: string;
  specs: Record<string, string>;
  estado: EstadoProducto;
  destacado: boolean;
  tags: string[];
};

export type Categoria = {
  id: CategoriaId;
  nombre: string;
  slug: string;
  descripcionCorta: string;
  cantidadModelos: number;
};
