# 02 · Arquitectura

## Stack

| Pieza | Elección | Motivo |
|---|---|---|
| Framework | React 18+ con TypeScript | Componentes reutilizables por nivel, tipado de los datos. |
| Build | Vite | Rápido y con salida estática. |
| Rutas | React Router (modo `HashRouter` si se usa GitHub Pages sin configuración extra; `BrowserRouter` en Netlify) | URLs compartibles. |
| Animaciones | Framer Motion | Zoom y transiciones con `layoutId`; respeta `prefers-reduced-motion`. |
| Estilos | CSS Modules o Tailwind CSS (elegir uno; preferencia: Tailwind) | Sencillo y responsive. |
| i18n | Textos de interfaz en `src/i18n/es.json`; contenido con campos por idioma | Preparado para inglés. |
| Tests | Vitest + Testing Library; un test de integridad de datos | Evita datos rotos. |
| Calidad | ESLint + Prettier | Consistencia. |

Sin backend, sin base de datos, sin API en tiempo de ejecución.

## Estructura de carpetas

```
/
├─ public/
│  └─ images/segments/        # imágenes optimizadas, nombre = id del segmento
├─ scripts/
│  ├─ build-data.ts           # (opcional) genera timeline.json desde 04-contenido/*.md
│  ├─ fetch-images.ts         # busca candidatas en Wikimedia Commons y guarda licencia/autor
│  ├─ optimize-images.ts      # genera WebP en 480/960/1600 px
│  └─ check-links.ts          # comprueba que las fuentes responden 200
├─ src/
│  ├─ data/
│  │  ├─ timeline.json        # todos los segmentos (ver 03-modelo-datos.md)
│  │  └─ timeline.ts          # carga, índices por id, helpers (hijos, padre, hermanos, ruta)
│  ├─ components/
│  │  ├─ TimelineBar.tsx      # franja horizontal de bloques (proporcional/equilibrada)
│  │  ├─ SegmentBlock.tsx     # bloque individual con color, nombre y tooltip
│  │  ├─ SegmentCard.tsx      # tarjeta con imagen y resumen
│  │  ├─ SegmentDetail.tsx    # ficha completa
│  │  ├─ Breadcrumbs.tsx
│  │  ├─ ScaleIndicator.tsx   # mini-franja "Estás aquí"
│  │  ├─ ImageWithCredit.tsx  # imagen responsive + atribución
│  │  └─ PrevNextNav.tsx
│  ├─ pages/
│  │  ├─ HomePage.tsx
│  │  ├─ SegmentPage.tsx
│  │  ├─ AboutPage.tsx
│  │  └─ NotFoundPage.tsx
│  ├─ i18n/es.json
│  ├─ hooks/useKeyboardNav.ts
│  ├─ utils/format.ts         # formato de edades ("4.567 Ma", "11.700 años")
│  ├─ App.tsx
│  └─ main.tsx
├─ tests/
│  └─ data-integrity.test.ts
└─ ...config (vite, tsconfig, eslint, tailwind)
```

## Rutas

La URL refleja la jerarquía con los `slug` de cada segmento:

```
/                                   → portada (eones)
/fanerozoico                        → eón
/fanerozoico/mesozoico              → era
/fanerozoico/mesozoico/jurasico     → periodo
/fanerozoico/mesozoico/jurasico/jurasico-superior → época
/fanerozoico/paleozoico/carbonifero/pensilvanico/pensilvanico-medio → época dentro de subperiodo
/acerca-de
```

`SegmentPage` lee el último slug, busca el segmento y valida que la ruta completa coincide con sus ancestros; si no, redirige a la ruta correcta o muestra 404.

## Lógica de la franja (`TimelineBar`)

- Recibe una lista de segmentos hermanos (ordenados del más antiguo al más reciente, de izquierda a derecha).
- **Modo proporcional:** ancho = duración / duración total del padre.
- **Modo equilibrado:** ancho = `max(minimo, proporcional)` normalizado, con `minimo` ≈ 8 % para que todos sean clicables. (Alternativa: escala logarítmica de la duración.)
- El texto se oculta si el bloque es demasiado estrecho; el tooltip y el `aria-label` siempre están.

## Estado

No hace falta un gestor de estado global: la ruta es el estado. El modo de escala se guarda en `localStorage`.

## Datos

`timeline.json` es la única fuente de verdad en tiempo de ejecución. Puede escribirse a mano a partir de `04-contenido/` o generarse con `scripts/build-data.ts`. Los `.md` de contenido son la fuente editorial.
