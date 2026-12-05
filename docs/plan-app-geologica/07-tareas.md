# 07 · Tareas

Sigue las tareas en orden. Marca cada una con `[x]` al terminarla. Después de cada fase, la app debe compilar y los tests pasar.

## Fase 0 · Preparación

- [x] Crear proyecto con `npm create vite@latest` (plantilla `react-ts`).
- [x] Instalar React Router, Framer Motion, Tailwind CSS, Vitest + Testing Library, ESLint + Prettier. (Se usa oxlint en lugar de ESLint: ver `DECISIONES.md`.)
- [x] Crear la estructura de carpetas de `02-arquitectura.md`.
- [x] Crear `DECISIONES.md` para anotar decisiones tomadas durante el desarrollo.

## Fase 1 · Datos

- [x] Definir los tipos de `03-modelo-datos.md` en `src/data/types.ts`.
- [x] Construir `src/data/timeline.json` con **todos** los segmentos de `04-contenido/` (edades, color, textos, fuentes). Imagen provisional: un degradado del color del segmento.
- [x] Implementar `src/data/timeline.ts`: `getById`, `getChildren`, `getParent`, `getAncestors`, `getSiblings`, `getPrevNext`, `getPath`, `findByPath`.
- [x] Escribir `tests/data-integrity.test.ts` con las 8 reglas de `03-modelo-datos.md` y hacer que pase. **Si alguna edad no cuadra, comprobarla en <https://stratigraphy.org/chart> y anotar la corrección en `DECISIONES.md`.**

## Fase 2 · Navegación básica (sin estilo)

- [x] Rutas de `02-arquitectura.md` con `HomePage`, `SegmentPage`, `AboutPage`, `NotFoundPage`.
- [x] `TimelineBar` con modos proporcional y equilibrado (persistido en `localStorage`).
- [x] `Breadcrumbs`, `PrevNextNav`, lista de hijos.
- [x] `SegmentDetail` con todos los apartados.
- [x] Navegación con teclado (`useKeyboardNav`).
- [x] Tests de componentes: la portada muestra 4 eones; clic en Fanerozoico muestra 3 eras; la ruta de una época muestra sus migas correctas.

## Fase 3 · Diseño y animación

- [x] Aplicar `05-diseno-visual.md` (colores, tipografía, tarjetas, ficha).
- [x] Contraste automático de texto sobre el color de cada bloque.
- [x] Animación de zoom con Framer Motion y alternativa con `prefers-reduced-motion`.
- [x] `ScaleIndicator` ("Estás aquí").
- [x] Responsive en los tres tamaños.

## Fase 4 · Imágenes

- [x] Script `scripts/fetch-images.ts`: para cada segmento, usar los **términos de búsqueda** de `04-contenido/` contra la API de Wikimedia Commons (`action=query&generator=search&gsrnamespace=6&prop=imageinfo&iiprop=url|extmetadata`), quedarse con las 5 primeras candidatas con licencia permitida (CC0, PD, CC BY, CC BY-SA) y escribir `scripts/image-candidates.json` con URL, autor (`extmetadata.Artist`), licencia (`LicenseShortName`, `LicenseUrl`) y página del fichero. Enviar un `User-Agent` genérico descriptivo, como pide Wikimedia.
- [x] Generar `image-candidates.html`: una página local con las candidatas de cada segmento para que **el autor del proyecto elija** una por segmento (guardar la elección en `scripts/image-choices.json`). No elegir imágenes sin esta revisión.
- [x] Descargar las elegidas, optimizarlas (`scripts/build-images.ts` con `sharp`: WebP 480/960/1600 px) y rellenar `image` en `timeline.json`.
- [x] `ImageWithCredit` con `srcset`, `loading="lazy"` y atribución.
- [x] Página "Acerca de" con la lista completa de créditos.

## Fase 5 · Calidad

- [ ] `scripts/check-links.ts`: comprobar que todas las URL de `sources` y `sourceUrl` responden (200/301). Sustituir las rotas por una fuente equivalente fiable.
- [ ] Revisión de accesibilidad (axe o Lighthouse) y corregir.
- [ ] Revisión de rendimiento (Lighthouse ≥ 90).
- [ ] Meta etiquetas (título y descripción por ruta, Open Graph con la imagen del segmento) y favicon.

## Fase 6 · Despliegue

- [x] Seguir `06-despliegue.md` (opción A: GitHub Pages): `base` por variable de entorno, workflow y `404.html`.
- [x] Publicada en https://guilleabril.github.io/historia-de-la-tierra/ (repo `GuilleAbril/historia-de-la-tierra`).
- [x] Comprobar en producción: recargar una ruta profunda sirve la app (vía `404.html`), imágenes y favicon cargan.
- [ ] Revisar a fondo en móvil y en otros navegadores (aspecto, tamaños táctiles, atribuciones visibles).

## Fase 7 · Extras (opcional)

- [ ] Comparador "Si la historia de la Tierra fuera un día…".
- [ ] Buscador.
- [ ] Modo recorrido automático.
- [ ] Traducción al inglés.
