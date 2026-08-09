# Cómo publicar esto

Instrucciones para seguir sin pensar. Cada paso dice qué hacer y qué tenés que
ver para saber que salió bien.

Si algo no coincide con lo que dice acá, frená y revisá antes de seguir.

---

## 1 · Subir el código a GitHub

El repositorio ya está inicializado, con el commit inicial hecho y el remote
configurado. Solo falta el push, que pide tus credenciales.

Abrí una terminal **en la carpeta del proyecto** y corré:

```bash
git push -u origin main
```

**Qué va a pasar:** te va a pedir usuario y contraseña de GitHub. En la
contraseña **no va tu contraseña de GitHub**: va un *Personal Access Token*.
Si no tenés uno:

1. Entrá a https://github.com/settings/tokens
2. *Generate new token* → *Generate new token (classic)*
3. Ponele un nombre cualquiera (ej. "deploy zona musica")
4. Marcá el permiso **`repo`**
5. *Generate token* y copiá el código que aparece (empieza con `ghp_`)
6. Pegalo cuando la terminal te pida la contraseña

**Cómo sabés que salió bien:** entrá a
https://github.com/felipeLopz/ZonaMusica y tenés que ver los archivos.

> **Si dice `Repository not found` o `permission denied`:** el repositorio
> tiene que existir en GitHub antes del push. Crealo vacío desde
> https://github.com/new con el nombre `ZonaMusica`, **sin** marcar
> "Add a README file", y volvé a correr el push.

---

## 2 · Conectar Vercel

1. Entrá a https://vercel.com y logueate **con tu cuenta de GitHub**.
2. Botón **Add New…** → **Project**.
3. En la lista de repositorios buscá **ZonaMusica** y tocá **Import**.
   - Si no aparece: **Adjust GitHub App Permissions** y dale acceso al repo.
4. En la pantalla de configuración **no toques nada**. Vercel detecta Next.js
   solo y completa todo bien:
   - Framework Preset: `Next.js`
   - Build Command: `next build`
   - Output Directory: `.next`
5. **Deploy**.

Tarda 1 a 3 minutos. Cuando termina te da una URL tipo
`zonamusica-algo.vercel.app`.

**Cómo sabés que salió bien:** abrís esa URL y ves el sitio con la franja roja
arriba que dice *"Demo · Sitio de demostración, no oficial de Zona Música"*.

> **Cada vez que hagas `git push`, Vercel vuelve a desplegar solo.** No hay que
> hacer nada más.

---

## 3 · Variables de entorno

**No hay que definir ninguna.** El proyecto no usa variables de entorno: todo
lo configurable vive en `lib/config.ts` y viaja en el código.

Si Vercel te pregunta por variables, seguí de largo.

---

## 4 · Conectar un dominio propio (más adelante)

Solo cuando tengas un dominio comprado.

1. En Vercel, entrá al proyecto → **Settings** → **Domains**.
2. Escribí el dominio (ej. `zonamusica.com.ar`) y **Add**.
3. Vercel te muestra unos registros DNS. Copialos.
4. Entrá al panel de donde compraste el dominio (NIC.ar, GoDaddy, Namecheap…)
   y cargá esos registros:
   - para el dominio pelado: un registro **A** apuntando a la IP que te dio
   - para `www`: un registro **CNAME** apuntando a `cname.vercel-dns.com`
5. Esperá. Puede tardar de 10 minutos a 24 horas.

**Cómo sabés que salió bien:** en Vercel, al lado del dominio aparece
**Valid Configuration** en verde.

> **Importante:** después de conectar el dominio hay que actualizar `SITE_URL`
> en `lib/seo.ts` con la dirección real. Lo usan el sitemap, las imágenes de
> previsualización y los metadatos. Si queda el dominio viejo, las
> previsualizaciones de WhatsApp van a apuntar a ningún lado.

---

## 5 · Cuando el comercio apruebe publicar

**Hasta que eso pase, no toques nada de esta sección.** El sitio está
bloqueado a propósito: es una demo no autorizada, no puede indexarse en Google
y no puede mandarle mensajes al comercio.

Son **cinco cambios** y hay que hacer **los cinco**. Si hacés algunos sí y
otros no, el sitio queda en un estado peor que ahora.

### 5.1 · Sacar la franja de demo

En `lib/config.ts`:

```ts
export const ES_DEMO = false;
```

La franja desaparece y el header vuelve solo a su lugar. No hay que ajustar
nada más.

### 5.2 · Poner el número real de WhatsApp

En `lib/config.ts`, reemplazá el valor de `WHATSAPP_NUMERO` por el número real
del comercio.

> El número real **no está escrito en este repositorio a propósito** (es
> público y el comercio no autorizó esta demo). Lo tenés anotado en tu
> `NOTAS.md` local, en la lista de datos confirmados.

⚠️ **Este es el paso más delicado de todos.** Ese número alimenta TODOS los
botones de WhatsApp del sitio. Mientras sea una demo tiene que quedar el de
prueba (`5492613900039`), porque si no cualquier desconocido que abra el sitio
le escribe al comercio.

**Verificá después:** abrí el sitio, tocá cualquier botón de WhatsApp y fijate
que el número que aparece arriba sea el del comercio.

### 5.3 · Sacar el bloqueo a buscadores (son tres lugares)

**a)** En `lib/seo.ts`, vaciar el objeto:

```ts
export const ROBOTS_DEMO: Metadata["robots"] = {};
```

**b)** En `app/robots.ts`, borrar el `return` de arriba y descomentar el bloque
de producción que está más abajo (está señalizado en el archivo).

**c)** En `next.config.ts`, borrar el bloque `headers()` entero.

Los tres tienen que salir juntos. Si sacás uno solo, el sitio sigue bloqueado y
vas a pensar que Google no lo indexa por otra cosa.

### 5.4 · Poner el dominio real

En `lib/seo.ts`:

```ts
export const SITE_URL = "https://elDominioReal.com.ar";
```

### 5.5 · Reemplazar las fotos

Las de `public/productos-ref/` son provisorias y de terceros: **no pueden
quedar** en un sitio publicado.

1. Poné las fotos que dé el comercio en `public/productos/`
2. Actualizá el campo `imagenes` de cada producto en `lib/data/productos.ts`
3. Borrá la carpeta `public/productos-ref/` entera

### Y después

```bash
npm run build
npm test
```

Los dos tienen que pasar sin errores. Recién ahí:

```bash
git add -A
git commit -m "Sale de modo demo: sitio autorizado por el comercio"
git push
```

Vercel despliega solo.

---

## Si algo se rompe

**El build falla en Vercel pero anda local.** Casi siempre es que algo no se
subió. Corré `git status`: si aparecen archivos sin commitear, hacé
`git add -A`, `git commit` y `git push`.

**El sitio carga sin estilos.** Es caché. Abrilo en una ventana de incógnito.

**Las imágenes no cargan.** Fijate que la carpeta `public/` se haya subido:
entrá a https://github.com/felipeLopz/ZonaMusica/tree/main/public y tiene que
estar.

**Volver atrás un deploy.** En Vercel, **Deployments**, buscá el anterior que
funcionaba, los tres puntitos, **Promote to Production**. Es instantáneo y no
toca el código.
