# Viaje por la historia de la Tierra

**Web:** https://guilleabril.github.io/historia-de-la-tierra/

Web interactiva para explorar la escala de tiempo geológico (eón → era → periodo → época). La documentación del proyecto está en [`docs/plan-app-geologica/`](docs/plan-app-geologica/README.md) y las decisiones tomadas durante el desarrollo, en [`DECISIONES.md`](DECISIONES.md).

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias. |
| `npm run dev` | Arranca el servidor de desarrollo (http://localhost:5180). |
| `npm test` | Ejecuta los tests (Vitest); `npm test -- --run` para una sola pasada. |
| `npm run data` | Regenera `src/data/timeline.json` a partir de `docs/plan-app-geologica/04-contenido/*.md`. |
| `npm run images:fetch -- --rank eon` | Busca imágenes candidatas en Wikimedia Commons (aquí, solo para los eones; también admite ids concretos o `--missing`) y genera `scripts/image-candidates.html` para elegirlas. |
| `npm run images:build` | Descarga y optimiza las imágenes elegidas en `scripts/image-choices.json`, guarda su autor y licencia y regenera los datos. |
| `npm run lint` | Linter (oxlint). |
| `npm run format` | Formatea con Prettier. |
| `npm run build` | Compila la web estática en `dist/`. |

## Estado

Fases 0-3 de [`07-tareas.md`](docs/plan-app-geologica/07-tareas.md) hechas: datos, navegación, diseño y animación. Fase 4 (imágenes) hecha: los 76 segmentos tienen imagen de Wikimedia Commons con licencia libre y su atribución (los eones, elegidos por el autor; el resto, por el asistente, ver `DECISIONES.md`). Fase 6 (despliegue) hecha: la web está en **https://guilleabril.github.io/historia-de-la-tierra/** y se vuelve a publicar sola en cada push a `main` (ver [`06-despliegue.md`](docs/plan-app-geologica/06-despliegue.md)). Queda pendiente la fase 5 (pulido: enlaces, accesibilidad, rendimiento, meta etiquetas) y revisar la web en móvil.
