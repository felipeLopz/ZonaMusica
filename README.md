# Zona Música

Sitio de catálogo para **Zona Música**, disquería de instrumentos musicales en
el centro de Mendoza. Catálogo con filtros y búsqueda, comparador de productos,
guía de compra y armado de consultas que se envían por WhatsApp.

> ### ⚠️ Demo no autorizada
>
> Este sitio **no es oficial** y el comercio no lo aprobó. Está publicado como
> demostración de trabajo.
>
> Por eso, mientras `ES_DEMO` esté en `true` (`lib/config.ts`):
>
> - se muestra una franja fija que aclara que no es el sitio oficial;
> - el número de WhatsApp es **de prueba**, no el del comercio;
> - el sitio está bloqueado para buscadores por tres vías (meta `robots`,
>   `robots.txt` y cabecera `X-Robots-Tag`).
>
> Los pasos para revertir todo eso el día que el comercio apruebe publicar
> están en [`DEPLOY.md`](./DEPLOY.md).

## Stack

- **Next.js 15** (App Router) · **React 19** · **TypeScript**
- **Tailwind v4** para utilidades, con los tokens de tema en `app/globals.css`
- **Vitest** para los tests de la lógica pura
- **framer-motion** solo donde hace falta orquestar entradas y salidas

## Correrlo

```bash
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm start` | Sirve el build (puerto 3100) |
| `npm test` | Corre los tests una vez |
| `npm run test:watch` | Tests en modo watch |

## Cómo está organizado

```
app/            Rutas (App Router). @modal es la vista rápida interceptada.
components/     Componentes, agrupados por sección del sitio.
lib/            Lógica pura y datos. Sin JSX: es lo que cubren los tests.
  config.ts     Datos del comercio y banderas (ES_DEMO, HACE_ENVIOS…).
  data/         Catálogo, categorías y marcas.
tests/          Tests de la lógica de lib/.
```

Dos criterios que se sostienen en todo el proyecto:

1. **Un solo lugar por dato.** Los horarios, las marcas oficiales, las cuotas y
   la dirección salen de `lib/config.ts` y todo lo demás se deriva. Si un valor
   aparece escrito a mano en un componente, es un error.
2. **La lógica vive en `lib/` y se testea; los componentes solo dibujan.** Por
   eso los tests no necesitan renderizar nada.

## Temas

El sitio tiene dos: **Lado A** (claro) y **Lado B** (oscuro), en referencia a
los lados de un disco. Se cambian con el vinilo del header y se guardan en
`localStorage`. Los colores son custom properties: ningún componente escribe un
hex.

## Fotos de producto

Las imágenes de `public/productos-ref/` son **provisorias**, tomadas de sitios
de fabricantes para poder maquetar. Las definitivas las provee el comercio. El
detalle de cada una está documentado fuera del repositorio.
