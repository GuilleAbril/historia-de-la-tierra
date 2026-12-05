# 01 · Especificación funcional

## Objetivo

Una web en la que cualquier persona (estudiantes, curiosos, docentes) pueda **entrar y trastear**: hacer clic en un tiempo de la Tierra, ver cómo era, bajar a más detalle y volver atrás, todo sin perderse.

## Público y tono

- Público general a partir de unos 12 años. Lenguaje divulgativo, riguroso pero sin jerga innecesaria; cuando aparezca un término técnico, se explica en una frase.
- Idioma: español (España). Textos preparados para traducirse.

## Jerarquía temporal

Sigue la Tabla Cronoestratigráfica Internacional (ICS v2023/04):

```
Eón ─► Era ─► Periodo ─► (Subperiodo, solo en el Carbonífero) ─► Época
```

- 4 eones: Hádico, Arcaico, Proterozoico y Fanerozoico.
- Los niveles terminan donde la ICS deja de subdividir:
  - Hádico: sin hijos.
  - Arcaico: 4 eras, sin periodos.
  - Proterozoico: 3 eras con 10 periodos, sin épocas.
  - Fanerozoico: 3 eras, 12 periodos, 2 subperiodos (Misisípico y Pensilvánico) y 38 épocas.
- Los **pisos/edades** no son un nivel navegable: aparecen como lista dentro de la ficha de su época.

## Pantallas y flujo

### 1. Portada (vista de eones)

- Título de la app y una frase de bienvenida ("4.567 millones de años en cuatro clics").
- Una **franja horizontal** dividida en los 4 eones. Cada bloque tiene el color oficial de la ICS, su nombre y su rango de edades.
- Selector de escala: **proporcional** (cada bloque mide según su duración real) o **equilibrada** (todos los bloques visibles con un ancho mínimo legible). Por defecto, equilibrada, porque en escala real el Fanerozoico es muy estrecho.
- Debajo de la franja, tarjetas grandes de los 4 eones con su imagen y un resumen de una línea.

### 2. Vista de un segmento (eón, era, periodo, subperiodo o época)

- **Migas de pan** arriba: `Inicio › Fanerozoico › Mesozoico › Jurásico`. Cada miga es clicable.
- **Franja de contexto**: la franja del nivel actual, con el segmento seleccionado resaltado y sus hermanos atenuados (se puede saltar a un hermano con un clic).
- **Ficha del segmento**:
  - Imagen representativa grande con pie de foto y atribución (autor, licencia, enlace a la fuente).
  - Nombre, rango (p. ej. "201,4 – 145,0 millones de años"), duración y nivel ("Periodo").
  - Resumen (2-3 frases).
  - Apartados: **Clima**, **Vida** (fauna y flora), **Geografía** (continentes, océanos), **Eventos clave** (lista), y en las épocas, **Pisos/edades** (lista).
  - Fuentes de la descripción (enlaces).
- **Hijos**: franja y tarjetas de los segmentos que contiene, si los tiene. Si no tiene hijos, se indica ("Este es el nivel más detallado que usamos en la app").
- Botones **anterior / siguiente** para moverse al segmento contiguo en el tiempo del mismo nivel.

### 3. Página "Acerca de"

- Qué es la app, cómo se ha hecho, fuentes de datos (ICS) y **lista completa de créditos de imágenes**.

## Interacción

- Clic o tap en un bloque: zoom animado hacia ese bloque, que se convierte en la nueva vista.
- Al pasar el ratón por un bloque: tooltip con nombre, rango y una línea de resumen.
- Teclado: flechas izquierda/derecha para moverse entre hermanos, Enter para entrar, Escape o Retroceso para subir un nivel.
- Cada vista tiene su propia URL (se puede compartir y el botón "atrás" del navegador funciona).
- Mini-indicador "Estás aquí" con una franja de los 4.567 Ma completos y la posición del segmento actual (para no perder la escala).

## Extras (no imprescindibles para la primera versión)

- Comparador de escala: "Si la historia de la Tierra fuera un día, este periodo duraría X horas".
- Buscador por nombre ("Jurásico", "dinosaurios").
- Modo "recorrido": avanzar automáticamente del Hádico al Holoceno.
- Versión en inglés.

## Requisitos no funcionales

- Responsive: en móvil la franja horizontal se puede desplazar y las tarjetas pasan a una columna.
- Accesibilidad: contraste AA, textos alternativos en todas las imágenes, navegación completa con teclado, `prefers-reduced-motion` desactiva el zoom animado.
- Rendimiento: carga inicial < 2 s en 4G; imágenes optimizadas (WebP, varios tamaños, carga diferida).
- Funciona sin backend; todo el contenido es estático.
- Toda imagen muestra su atribución según su licencia.
