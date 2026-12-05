# 06 · Despliegue

La app es una web estática (`npm run build` → carpeta `dist/`). Dos opciones gratuitas; la principal es GitHub Pages.

## Opción A (principal): GitHub Pages con GitHub Actions

Es la opción en uso. Repositorio: `GuilleAbril/historia-de-la-tierra` (público: en una cuenta gratuita, Pages solo publica repos públicos).

1. `vite.config.ts` toma `base` de la variable `BASE_PATH` (por defecto `/`). El workflow la fija a `/<nombre-del-repo>/`, así que renombrar el repo no obliga a tocar el código. Con dominio propio, quitar `BASE_PATH` del workflow para que quede `/`.
2. Se mantiene `BrowserRouter` (con `basename={import.meta.env.BASE_URL}`) y el build copia `index.html` a `404.html`, para tener URLs limpias y que recargar una ruta profunda funcione. Las imágenes anteponen `BASE_URL` a su ruta (`ImageWithCredit`).
3. `.github/workflows/deploy.yml`: en cada push a `main` (o a mano desde la pestaña *Actions*) instala con `npm ci`, pasa las mismas comprobaciones que en local (`tsc -b`, tests, lint, prettier), compila con `BASE_PATH`, crea `404.html` y publica `dist/`. Si falla una comprobación, no se publica nada y sigue en línea la versión anterior.
4. En GitHub, una sola vez: *Settings → Pages → Build and deployment → Source: GitHub Actions*.
5. La web queda en `https://guilleabril.github.io/historia-de-la-tierra/`.

## Opción B: Netlify

1. Conectar el repositorio en Netlify.
2. Build command: `npm run build`. Publish directory: `dist`.
3. Añadir `public/_redirects` con `/*  /index.html  200` para las rutas.
4. `base: '/'` en Vite.

## Dominio propio (opcional)

Comprar un dominio y apuntarlo según la documentación del hosting elegido (registro CNAME). En GitHub Pages, añadir el fichero `public/CNAME` con el dominio.

## Comprobaciones antes de publicar

- `npm test` pasa (incluido el test de integridad de datos).
- `npm run check-links` sin enlaces rotos.
- Todas las imágenes tienen atribución y aparecen en la página "Acerca de".
- Lighthouse ≥ 90 en rendimiento y accesibilidad.
