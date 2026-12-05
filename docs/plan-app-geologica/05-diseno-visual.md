# 05 · Diseño visual

## Concepto

"Estratos": la interfaz recuerda a capas de roca. Fondo oscuro y neutro (como una vitrina de museo) para que los colores oficiales de la ICS y las imágenes sean los protagonistas.

## Colores

- **Segmentos:** siempre su color oficial de la ICS (campo `color`, ver `04-contenido/`). Texto sobre el bloque en negro o blanco según contraste (calcular luminancia; umbral WCAG AA).
- **Interfaz:**
  - Fondo: `#14161A`
  - Superficie (tarjetas): `#1F2228`
  - Texto principal: `#F2F2F0`
  - Texto secundario: `#A8ADB5`
  - Acento (enlaces, foco): `#E8B04B` (ámbar)
- Modo claro opcional (fondo `#F7F5F0`, texto `#1A1A1A`).

## Tipografía

- Títulos: una serif con carácter de libro de ciencia (p. ej. *Fraunces* o *Source Serif 4*, de Google Fonts, licencia OFL).
- Texto: *Inter* o *Source Sans 3*.
- Cifras de edad en tabulares (`font-variant-numeric: tabular-nums`).

## Componentes

- **Franja (`TimelineBar`)**: altura 72-96 px en escritorio, 56 px en móvil; bloques con borde fino oscuro entre ellos; el seleccionado se eleva (sombra) y los hermanos bajan a 50 % de opacidad.
- **Tarjetas**: imagen 16:9 arriba, franja del color del segmento de 6 px en el borde superior, nombre, rango y resumen de una línea.
- **Ficha**: imagen a ancho completo (máx. 1600 px) con degradado inferior para el título encima; apartados en dos columnas en escritorio (Clima/Geografía a un lado, Vida/Eventos al otro), una columna en móvil.
- **Atribución**: texto pequeño bajo la imagen: "Imagen: Autor, CC BY-SA 4.0, vía Wikimedia Commons" con enlaces.

## Animación

- Al entrar en un segmento: el bloque clicado se expande hasta ocupar la franja completa (Framer Motion `layoutId`) y sus hijos aparecen en cascada (stagger de 40 ms). Duración total ≈ 450 ms, curva `easeInOut`.
- Al subir de nivel: animación inversa.
- `prefers-reduced-motion: reduce` → transiciones de opacidad simples, sin zoom.

## Responsive

- ≥ 1024 px: franja completa, tarjetas en rejilla de 3-4 columnas.
- 640-1023 px: rejilla de 2 columnas.
- < 640 px: franja con desplazamiento horizontal y ajuste (scroll-snap), tarjetas en 1 columna, migas de pan abreviadas ("… › Jurásico").

## Accesibilidad

- Cada bloque es un `<a>` con `aria-label="Jurásico, de 201,4 a 145 millones de años"`.
- Foco visible con el color de acento.
- Contraste mínimo AA en todos los textos.
