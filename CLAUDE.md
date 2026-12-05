# Historia de la Tierra

Web estática (React 19 + TypeScript + Vite 8 + Tailwind 4 + Framer Motion) para explorar la escala de tiempo geológico: eón → era → periodo → (subperiodo) → época, 76 segmentos. Todo en español: código comentado, textos, documentación y respuestas.

## Dónde está cada cosa

- `docs/plan-app-geologica/`: especificación, arquitectura, modelo de datos, diseño, despliegue y `07-tareas.md` (fases y estado).
- `docs/plan-app-geologica/04-contenido/*.md`: fuente editorial de los segmentos (textos, edades, colores ICS y campo **Imagen** con los términos de búsqueda). `src/data/timeline.json` se genera con `npm run data`; no se edita a mano.
- `DECISIONES.md`: decisiones tomadas y por qué. Léelo antes de cambiar algo relacionado y añade ahí las decisiones nuevas.
- `README.md`: comandos.

## Repositorio y despliegue

- GitHub: `GuilleAbril/historia-de-la-tierra` (público, SHA-1). Ramas: **`develop`** para el trabajo diario (no despliega) y **`main`** para publicar: se pasa a `main` solo lo que debe salir en la web. Web: https://guilleabril.github.io/historia-de-la-tierra/.
- Cada push a `main` lanza `.github/workflows/deploy.yml`: comprobaciones, build con `BASE_PATH=/<repo>/` y publicación en GitHub Pages. Si algo falla, no se publica. Detalles en `docs/plan-app-geologica/06-despliegue.md`.
- `base` de Vite sale de `BASE_PATH` (en local, `/`). Las rutas a ficheros de `public/` deben anteponer `import.meta.env.BASE_URL` (como `ImageWithCredit`); el router ya usa `basename`.
- Commit o push solo cuando lo pida el usuario. En Git Bash, para compilar con `BASE_PATH` hay que poner `MSYS_NO_PATHCONV=1`, o convierte la ruta a una de Windows.

## Imágenes

Flujo en `scripts/` (detalles en `DECISIONES.md`, «Fase 4»):

1. `npm run images:fetch -- --rank <rango>` o `-- <ids>`: busca candidatas en Wikimedia Commons → `scripts/image-candidates.json` y `image-candidates.html`.
2. Se eligen en `scripts/image-choices.json` (`file`, `alt`, `caption` en español y, opcional, `modified`).
3. `npm run images:build`: descarga, genera WebP de 480/960/1600 px en `public/images/segments/`, escribe autor y licencia en `scripts/image-credits.json` y regenera los datos.

Solo licencias CC0, dominio público, CC BY y CC BY-SA (nada de NC ni ND). Commons limita las peticiones: los scripts reintentan solos, pero buscar o descargar decenas de imágenes tarda varios minutos.

## Trabajo

- `npm run dev` lo arranca el usuario (puerto 5180, fijo). No dejes servidores en segundo plano; para probar en un navegador usa otro puerto y ciérralo al terminar.
- Antes de dar algo por hecho: `npx tsc -b`, `npm test -- --run`, `npm run lint` y `npx prettier --check src scripts`.
- `SegmentBlock` va en `memo` a propósito: sin él, la franja repite la animación de entrada en cada hover.
