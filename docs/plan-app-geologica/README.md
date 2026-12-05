# Viaje por la historia de la Tierra: documentación del proyecto

Aplicación web interactiva para explorar la escala de tiempo geológico. En la portada se ven los cuatro eones; al hacer clic en uno se despliegan sus eras, luego sus periodos y por último sus épocas. Cada segmento temporal tiene una imagen representativa y una ficha con sus características principales.

Esta carpeta contiene **todo lo necesario para que un asistente de programación (Claude Code en VS Code, la app de escritorio, etc.) construya y despliegue la aplicación** sin necesidad de más contexto.

## Cómo usar estos documentos

Pásale al asistente esta carpeta completa y un mensaje como:

> Lee `README.md` y después todos los ficheros en el orden indicado. Construye la aplicación siguiendo `07-tareas.md` tarea por tarea. Marca cada tarea como hecha en ese fichero al terminarla. Si algo de la documentación es ambiguo, elige la opción más sencilla y anótala en `DECISIONES.md`.

## Orden de lectura

| Fichero | Contenido |
|---|---|
| `01-especificacion.md` | Qué hace la app y cómo se usa (requisitos funcionales y de experiencia de usuario). |
| `02-arquitectura.md` | Stack, estructura de carpetas, componentes, rutas. |
| `03-modelo-datos.md` | Esquema de los datos (JSON) de cada segmento temporal. |
| `04-contenido/` | Contenido de cada segmento: edades, color, descripción, idea de imagen y fuentes. Un fichero por eón (el Fanerozoico, por tamaño, va dividido por eras). |
| `05-diseno-visual.md` | Colores, tipografía, animaciones y comportamiento responsive. |
| `06-despliegue.md` | Cómo publicar la web (GitHub Pages o Netlify). |
| `07-tareas.md` | Lista ordenada de tareas para construir la app. |

## Decisiones tomadas

- **Visualización:** bloques proporcionales a la duración, con zoom animado al entrar en un segmento.
- **Profundidad:** eón → era → periodo → época. Los pisos/edades solo aparecen como lista dentro de la ficha de cada época.
- **Precámbrico:** los niveles terminan donde la tabla de la ICS deja de subdividir (el Hádico no tiene eras; las eras del Arcaico no tienen periodos; los periodos del Proterozoico no tienen épocas).
- **Idioma:** español, con la estructura preparada para añadir inglés más adelante (i18n).
- **Stack:** React + Vite + TypeScript. Datos en JSON estático, sin backend.
- **Hosting:** web estática en GitHub Pages (alternativa: Netlify). Publicada en <https://guilleabril.github.io/historia-de-la-tierra/>; se actualiza sola con cada push a `main`.
- **Fichas:** con apartados (resumen, clima, vida, geografía, eventos clave, pisos/edades).
- **Imágenes:** con licencia libre (Wikimedia Commons u otras), descargadas al proyecto y con su atribución visible.

## Referencia cronoestratigráfica

Tabla Cronoestratigráfica Internacional de la Comisión Internacional de Estratigrafía (ICS), versión 2023/04, traducción al español. Fuente oficial: <https://stratigraphy.org/chart>. Cita recomendada: Cohen, K.M., Finney, S.C., Gibbard, P.L. & Fan, J.-X. (2013; actualizada) *The ICS International Chronostratigraphic Chart*. Episodes 36: 199-204.
