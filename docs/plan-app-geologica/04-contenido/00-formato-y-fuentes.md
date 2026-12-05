# 04 · Contenido: formato y fuentes

## Ficheros

| Fichero | Segmentos |
|---|---|
| `01-hadico.md` | Eón Hádico |
| `02-arcaico.md` | Eón Arcaico y sus 4 eras |
| `03-proterozoico.md` | Eón Proterozoico, 3 eras y 10 periodos |
| `04-fanerozoico.md` | Eón Fanerozoico (solo la ficha del eón) |
| `05-paleozoico.md` | Era Paleozoica, 6 periodos, 2 subperiodos y sus épocas |
| `06-mesozoico.md` | Era Mesozoica, 3 periodos y sus épocas |
| `07-cenozoico.md` | Era Cenozoica, 3 periodos y sus épocas |

## Formato de cada segmento

```
### Nombre
- id: `slug` · rank: period · parent: `padre` · order: 0
- startMa: 201.4 (±0.2) · endMa: 145.0 (~) · color: `#RRGGBB`
- **Resumen:** 2-3 frases.
- **Clima:** …
- **Vida:** …
- **Geografía:** …
- **Eventos clave:** evento 1; evento 2; …
- **Pisos/edades:** (solo épocas)
- **Imagen:** idea de la imagen · búsqueda en Commons: `términos en inglés`
- **Fuentes:** lista de enlaces
```

- `(~)` junto a una edad significa que la ICS la da como aproximada (`approximate: true` en la base del segmento siguiente / el propio segmento según corresponda).
- `(±x)` es la incertidumbre de esa edad.
- Las épocas tienen una ficha más corta; los apartados que falten heredan el contexto del periodo y no se muestran.

## Edades

Edades tomadas de la Tabla Cronoestratigráfica Internacional v2023/04 (la imagen de referencia del proyecto). **Antes de dar los datos por buenos, el asistente debe contrastarlos con <https://stratigraphy.org/chart>** y anotar en `DECISIONES.md` cualquier diferencia. Algunas edades se actualizan entre versiones (por ejemplo la base del Ordovícico, del Silúrico o del Cretácico); si se adopta una versión más reciente de la tabla, hay que hacerlo con todos los valores a la vez y cambiar la versión citada en el README.

Los colores son los oficiales de la ICS/CGMW (valores RGB publicados por la ICS). Contrastarlos también con la tabla oficial.

## Imágenes: criterios

1. Licencias permitidas: **CC0, dominio público, CC BY, CC BY-SA**. Nada de NC ni ND.
2. Fuente preferente: **Wikimedia Commons**. Alternativas: NASA, USGS, NOAA (dominio público en EE. UU.), Biodiversity Heritage Library (obras antiguas en dominio público).
3. Preferir reconstrucciones de paleoarte o fotos de fósiles/rocas reales frente a imágenes genéricas. Que se entienda de un vistazo qué hace especial ese tiempo (dinosaurios en el Jurásico, bosques de carbón en el Carbonífero, estromatolitos en el Arcaico…).
4. Evitar repetir la misma imagen en un segmento y su padre.
5. Registrar siempre: autor, licencia, URL de la licencia, URL de la página del fichero y si se ha modificado (recorte).
6. Formato de atribución: `Autor, Licencia, vía Wikimedia Commons` (cada parte con su enlace).
7. Las imágenes las propone el script `fetch-images.ts` con los términos de búsqueda indicados en cada segmento y **las elige una persona** (ver `07-tareas.md`, fase 4).

## Fuentes generales para las descripciones

Estas fuentes respaldan el contenido de todos los ficheros. Cada segmento lista además fuentes concretas.

- ICS, *International Chronostratigraphic Chart* v2023/04: <https://stratigraphy.org/chart>
- Gradstein, F.M., Ogg, J.G., Schmitz, M.D. & Ogg, G.M. (eds.) (2020). *Geologic Time Scale 2020*. Elsevier.
- University of California Museum of Paleontology, *The Geologic Time Scale*: <https://ucmp.berkeley.edu/exhibits/geologictime.php>
- Encyclopaedia Britannica, artículos por eón, era, periodo y época (enlaces en cada ficha).
- Smithsonian National Museum of Natural History, *Deep Time*: <https://naturalhistory.si.edu/exhibits/david-h-koch-hall-fossils-deep-time>
- Wikipedia en español: solo como apoyo y para contrastar la terminología en castellano, nunca como única fuente.

El script `check-links.ts` debe verificar todos los enlaces y sustituir los que fallen por una fuente equivalente fiable.

## Estilo de los textos

- Divulgativo, frases cortas, en presente histórico ("En el Jurásico, los dinosaurios dominan…").
- Cifras redondeadas en el texto ("hace unos 66 millones de años"); las cifras exactas ya aparecen en la cabecera de la ficha.
- Explicar los términos técnicos la primera vez (p. ej. "estromatolitos, rocas formadas por capas de microbios").
- Los textos de este directorio son una base revisada; el asistente puede pulir la redacción, pero no cambiar los datos sin fuente.
