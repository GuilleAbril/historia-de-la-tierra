# Decisiones tomadas durante el desarrollo

Cuando la documentación de `docs/plan-app-geologica/` era ambigua o no se podía seguir al pie de la letra, se eligió la opción más sencilla y se anota aquí.

## Fase 0 · Preparación

- **oxlint en lugar de ESLint.** La plantilla actual de Vite (`create-vite` 9.4, `react-ts`) trae TypeScript 7 y oxlint. `typescript-eslint` todavía no admite TypeScript 7 (pide `typescript < 6.1`), así que se mantiene **oxlint** (compatible con las reglas de ESLint, incluidas las de hooks de React) junto con **Prettier**. Si en el futuro hace falta ESLint, habrá que bajar a TypeScript 6 o esperar soporte.
- **Versiones:** React 19, Vite 8, React Router 7, Framer Motion 14, Tailwind CSS 4 (con `@tailwindcss/vite`, sin `tailwind.config`), Vitest 5.
- **Tailwind** (la preferencia del documento de arquitectura) en lugar de CSS Modules.
- **Fuentes tipográficas** autoalojadas con `@fontsource-variable` (Fraunces e Inter, licencia OFL) en vez de cargarlas desde Google Fonts: no hay peticiones a terceros y funcionan sin conexión.
- El proyecto se creó con `npm create vite@latest` en una carpeta temporal y se copió a la raíz, porque la raíz ya contenía `docs/`.

## Fase 1 · Datos

- **`timeline.json` se genera con `scripts/build-data.ts`** (`npm run data`) a partir de `docs/plan-app-geologica/04-contenido/*.md`, en lugar de escribirse a mano. Así los `.md` siguen siendo la única fuente editorial y no hay errores de transcripción en 76 fichas. Tras editar un `.md`, hay que ejecutar `npm run data`.
- El mismo script escribe `scripts/image-briefs.json` (idea de imagen y términos de búsqueda en Commons de cada segmento) para la fase 4. No se incluye en `timeline.json` para no enviar al navegador datos que la app no usa.
- **`image` es opcional** en el tipo `Segment` hasta la fase 4. Sin imagen se muestra un degradado del color oficial con textura de estratos. La regla 6 del test de integridad se aplica a toda imagen presente.
- **`Source.url` es opcional:** varias fuentes son artículos citados sin enlace (p. ej. Wilde et al. 2001, *Nature*). Se muestran como texto. No se han añadido DOI de memoria para no introducir enlaces sin verificar; se puede hacer en la fase 5 junto con `check-links`.
- **Nuevo campo `endApproximate`.** El modelo solo tenía `approximate` (aplicado a la edad de inicio). Como el contenido marca con `(~)` también algunas edades finales (p. ej. Jurásico: 201,4 – ~145,0), se añade `endApproximate` para poder mostrar "≈" en el final del rango. Un test comprueba que es coherente con el `approximate` del segmento siguiente.
- **`uncertaintyMa`** se toma solo del `(±x)` de la edad de inicio, como indica el modelo; el `(±x)` de la edad final pertenece al inicio del segmento siguiente.
- **`gssp`** no se rellena: el contenido no indica qué bases están definidas por GSSP. Queda pendiente si se quiere mostrar el "clavo dorado".
- **Herencia de fuentes:** una ficha sin fuentes propias (o con "las del Carbonífero") hereda las de su padre. Una época **con** fuentes propias (p. ej. Lopingiense, Jurásico Superior) las combina con las de su periodo, para no quedarse con una sola referencia muy específica.
- **Pisos del Přídolí:** "Sin pisos definidos" se guarda como lista vacía y la ficha lo indica con ese texto.
- **Listas (eventos clave, pisos):** se dividen por ";" respetando los paréntesis (el Pérmico tiene un ";" dentro de un paréntesis) y se pone en mayúscula la primera letra de cada elemento.
- **Edades:** el test de integridad pasa con los valores del contenido (ICS v2023/04): los hijos cubren exactamente a sus padres, sin huecos ni solapes, así que no ha hecho falta corregir ninguna edad. No se ha contrastado cada valor uno a uno con <https://stratigraphy.org/chart>. Hay versiones más recientes de la tabla que cambian algunas bases (como ya advierte `00-formato-y-fuentes.md`); se mantiene v2023/04 de forma coherente en todos los valores.
- Las edades se muestran sin ceros finales: "145" en lugar de "145,0", porque el JSON no conserva la precisión textual.

## Fase 2 · Navegación

- **`BrowserRouter`** con `basename = import.meta.env.BASE_URL`, pensando en la opción preferida de `06-despliegue.md` (copiar `index.html` a `404.html`). `base` en Vite sigue siendo `/` hasta la fase 6.
- **Anterior/siguiente** salta al segmento contiguo **del mismo nivel aunque tenga otro padre** (Jurásico Superior → Cretácico Inferior), como dice la especificación. Las **flechas del teclado** se mueven solo entre **hermanos**.
- **Teclado:** si el foco está en un bloque de una franja, ← → mueven el foco entre bloques (Intro entra, comportamiento nativo del enlace). Sin foco, ← → saltan al hermano, Intro entra en el primer hijo y Esc/Retroceso suben un nivel.
- **Migas de pan en móvil:** "… › Jurásico", donde "…" sube un nivel.
- El estado del modo de escala se comparte con un contexto de React mínimo y se guarda en `localStorage`; el resto del estado es la ruta.

## Fase 3 · Diseño y animación

- **Escenario con zoom:** el segmento actual se muestra como un bloque que ocupa toda la franja con sus hijos dentro. Cada bloque comparte `layoutId` con su versión ampliada, así que al entrar en un hijo este se expande hasta llenar el escenario, y al subir el escenario se encoge hasta su hueco. Los hijos aparecen en cascada (40 ms). Encima va la **franja de contexto** con los hermanos (el actual elevado y los demás atenuados).
- **Atenuado accesible:** en vez de bajar la opacidad del bloque al 50 % (el texto quedaba ilegible), se mezcla el color del fondo al 50 % con el fondo de la app y se recalcula el color del texto. Visualmente equivale a un 50 % de opacidad y mantiene el contraste AA.
- **Texto oscuro = negro puro.** Con el gris `#14161A`, siete colores ICS de luminancia media no llegaban a 4,5:1 ni con texto oscuro ni con blanco. Con negro puro, cualquier color alcanza al menos 4,58:1 con uno de los dos. Un test lo comprueba para los 76 colores, normales y atenuados.
- **Movimiento reducido:** `MotionConfig reducedMotion="user"` no desactiva las animaciones de `layoutId`, así que con `prefers-reduced-motion` no se asignan `layoutId` y solo quedan fundidos de opacidad (comprobado en Chrome).
- **Bloques memorizados (`memo`).** Al pasar el ratón, la franja guarda el tooltip en su estado y se vuelve a renderizar. Si los bloques se renderizaban con ella, Framer Motion les reaplicaba el `initial` (opacidad 0 y desplazamiento) y toda la franja repetía la entrada en cascada en cada hover (comprobado en Chrome). `SegmentBlock` va en `memo` y sus props deben ser estables (`ENTER` constante, `onHover` con `useCallback`).
- La etiqueta del texto de los bloques se oculta con *container queries* cuando el bloque es demasiado estrecho; el tooltip y el `aria-label` siempre están.
- Se ha adelantado el **título de pestaña por ruta** y un **favicon** de estratos (tareas de la fase 5), por ser triviales.
- **Pendiente de rendimiento (fase 5):** el JS de producción pesa ~505 kB (157 kB con gzip), y Vite avisa por superar 500 kB. Se puede dividir en *chunks* (React/Framer Motion/datos) cuando toque la revisión de rendimiento.

## Fase 4 · Imágenes

- **Puerto de desarrollo: 5180** (`server.port` con `strictPort` en `vite.config.ts`), para dejar libre el 5173 a otro frontend. Si el 5180 está ocupado, Vite falla en vez de saltar a otro puerto.
- **Flujo en tres pasos**, con la elección final hecha por una persona (o delegada expresamente):
  1. `npm run images:fetch -- --rank eon` (o ids concretos, o nada para todos) busca en Commons con los términos del campo **Imagen** y escribe `scripts/image-candidates.json` y `scripts/image-candidates.html`. Al buscar un subconjunto se conservan las candidatas del resto.
  2. En `image-candidates.html` se elige una por segmento y se guarda `scripts/image-choices.json`. Los textos `alt` y `caption` (en español) se añaden a mano en ese fichero.
  3. `npm run images:build` descarga las elegidas, genera WebP de 480/960/1600 px en `public/images/segments/` y escribe `scripts/image-credits.json`; después ejecuta `npm run data`, que copia cada crédito al campo `image` de `timeline.json`. Así `npm run data` no borra las imágenes al regenerar los datos.
- **Autor y licencia se vuelven a leer de Commons al descargar**, no se copian de la lista de candidatas, por si el fichero ha cambiado desde la búsqueda.
- **Filtros de candidatas:** además de la licencia (CC0, dominio público, CC BY, CC BY-SA; nada de NC ni ND), se descartan ficheros sin autor identificado, con restricciones de uso (`Restrictions`: marcas, derechos de imagen…), que no sean JPEG/PNG/WebP/TIFF (SVG, PDF, vídeo) o de menos de 960 px de ancho.
- **Las 5 plazas se reparten por turnos entre los términos de búsqueda** en lugar de tomar las 5 primeras del primer término, para que cada segmento tenga candidatas variadas (p. ej. en el Hádico, tanto la Tierra primitiva como el impacto que formó la Luna).
- **Licencias adaptadas a un país** ("CC BY-SA 3.0 DE") se aceptan: son CC BY/BY-SA de una versión concreta. El test de integridad las admite.
- **Se descarga la miniatura de 1600 px de Commons**, no el original (algunos superan los 50 MB). Se redimensiona sin recortar: el encuadre 16:9/21:9 lo hace `object-fit: cover`, así que `modified` es `false` salvo que se recorte a mano.
- **WebP calidad 70.** Con 78 la versión de 1600 px de una foto detallada pesaba ~550 kB; con 70, ~460 kB. Revisar en la fase 5.
- `ImageWithCredit` antepone `import.meta.env.BASE_URL` a `image.file`, para que las rutas sigan funcionando cuando `base` deja de ser `/` (fase 6).
- Las descargas se guardan en `scripts/.image-cache/` (ignorada por git) para no volver a pedirlas a Commons.
- **Elección delegada (eras, periodos y épocas).** El autor del proyecto eligió las imágenes de los cuatro eones y pidió expresamente que el asistente eligiera las de los 72 segmentos restantes. Criterios seguidos: que la imagen corresponda a la época (o, si no, que el pie lo aclare), que sea apaisada si es posible (las cabeceras son 21:9 y las tarjetas 16:9), sin texto incrustado, sin repetir ninguna imagen en toda la app y con preferencia por yacimientos y museos españoles cuando los había (El Pintado, Cerro de los Batallones, Altamira, Mauricio Antón).
- **Búsquedas propias cuando los términos de la ficha fallaban.** Algunos términos de 04-contenido devuelven resultados sin relación: «Bangiomorpha» encuentra fotos de una casa en Bélgica (el usuario de Commons que las subió se llama así) y «Columbia supercontinent» devuelve edificios de la Columbia Británica. Otros traen fósiles de otra edad (algas jurásicas para el Ectásico, acritarcos ediacáricos para el Estatérico). En esos segmentos se buscó con términos de formaciones de la edad correcta (Supergrupo Belt, cuarcita de Sioux, ritmitas glaciares neoproterozoicas, paleoglobos de 1.260 y 1.040 Ma, láminas de las *Palaeontologische Wandtafeln* para el Carbonífero). `build-images.ts` vuelve a comprobar licencia y autor de cualquier fichero, venga o no de la lista de candidatas.
- **Pies honestos.** Cuando el ejemplar no es exactamente de la época (el ortocono de Erfoud del Ordovícico Medio es silúrico; la ilustración de la Tierra helada del Criogénico se hizo para la glaciación huroniana), el pie no afirma lo contrario. Las maquetas, dioramas e interpretaciones modernas se indican como tales.
- **Los pies admiten `*cursiva*`** como el resto de textos (`RichText`), para los nombres científicos. Los textos alternativos no llevan marcas.
- **Peticiones a Commons:** ante un 429 (demasiadas peticiones) los scripts esperan lo que indica `Retry-After` y reintentan (`politeFetch`). `images:fetch` guarda tras cada segmento y admite `--missing` para retomar una búsqueda interrumpida.

## Fase 6 · Despliegue

- **Nombre: `historia-de-la-tierra`** (repo, `package.json` y URL), igual que el título visible «Historia de la Tierra». Se descartaron `historia-tierra` (le falta el «de la»), «mapa interactivo» (la app es una línea de tiempo, no un mapa) y nombres en inglés (toda la app está en español). La carpeta local y la clave de `localStorage` (`historia-tierra:escala`) se dejan como estaban: cambiar la clave borraría la preferencia guardada.
- **GitHub Pages con GitHub Actions**, en un repo público (Pages gratis solo publica repos públicos). De momento el código no lleva licencia (por defecto, todos los derechos reservados); se puede añadir un `LICENSE` más adelante. Las imágenes conservan su licencia de Commons, indicada en sus créditos.
- **`base` por variable de entorno (`BASE_PATH`)** en lugar de escribir `/historia-de-la-tierra/` en `vite.config.ts`: el workflow lo calcula con el nombre del repo, así que en local sigue siendo `/` y renombrar el repo no rompe la web.
- **`BrowserRouter` + `404.html`** (copia de `index.html`) en lugar de `HashRouter`, para tener URLs limpias.
- **El workflow pasa las mismas comprobaciones que se piden en local** (`tsc -b`, tests, lint, prettier) antes de compilar: si algo falla, no se publica.
- **Node 24 en CI** (el mismo que en local); Vite 8 no funciona con versiones antiguas de Node 20.
- **Repo en SHA-1**, no SHA-256: GitHub ofrece SHA-256 en *preview*, el soporte en `actions/checkout` es reciente, Git local (2.34) lo trata como experimental y no se puede mezclar con repos SHA-1. Sin ventaja práctica para este proyecto.
- **`.gitattributes` con `eol=lf`:** Git en Windows tiene `core.autocrlf=true` y convertiría los ficheros a CRLF al sacarlos, lo que haría fallar `prettier --check`. Las imágenes van marcadas como binarias.
- **Rutas profundas con código 404:** es el precio de `404.html` en GitHub Pages (ver `06-despliegue.md`). Se acepta por ahora; si hace falta SEO o vistas previas de enlaces, prerenderizar las rutas o pasar a Netlify.
- **Rama `develop` para el día a día.** El workflow solo se dispara con `main`; así los cambios de documentación o el trabajo a medias no vuelven a publicar la web. Se pasa a `main` cuando hay algo que publicar.
