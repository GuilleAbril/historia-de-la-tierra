# 03 · Modelo de datos

Todos los segmentos viven en `src/data/timeline.json` como una lista plana. La jerarquía se reconstruye con `parentId`.

## Tipo TypeScript

```ts
export type Rank = 'eon' | 'era' | 'period' | 'subperiod' | 'epoch';

export interface Localized<T = string> {
  es: T;
  en?: T; // para la futura versión en inglés
}

export interface ImageInfo {
  file: string;          // ruta local sin extensión ni tamaño: "/images/segments/jurasico"
  alt: Localized;        // texto alternativo descriptivo
  caption: Localized;    // pie de foto
  author: string;        // autor tal como pide la licencia
  license: string;       // "CC BY-SA 4.0", "CC0", "Dominio público"...
  licenseUrl: string;
  sourceUrl: string;     // página del fichero en Commons u otra fuente
  modified?: boolean;    // true si se ha recortado/editado (CC BY-SA lo exige indicar)
}

export interface Source {
  title: string;
  url: string;
}

export interface Segment {
  id: string;            // único, igual que el slug: "jurasico"
  slug: string;          // usado en la URL
  rank: Rank;
  parentId: string | null;
  order: number;         // posición entre hermanos, 0 = el más antiguo
  name: Localized;       // "Jurásico"
  startMa: number;       // inicio (más antiguo), millones de años
  endMa: number;         // final (más reciente)
  uncertaintyMa?: number;// ± de la edad de inicio, si la ICS lo da
  approximate?: boolean; // true si la ICS marca la edad con "~"
  gssp?: boolean;        // true si la base está definida por un GSSP ("clavo dorado")
  color: string;         // color oficial ICS (hex)
  image: ImageInfo;
  summary: Localized;    // 2-3 frases
  climate?: Localized;
  life?: Localized;      // fauna y flora
  geography?: Localized;
  keyEvents?: Localized<string[]>;
  stages?: Localized<string[]>; // pisos/edades (solo en épocas)
  sources: Source[];
}
```

## Ejemplo

```json
{
  "id": "jurasico",
  "slug": "jurasico",
  "rank": "period",
  "parentId": "mesozoico",
  "order": 1,
  "name": { "es": "Jurásico" },
  "startMa": 201.4,
  "endMa": 145.0,
  "uncertaintyMa": 0.2,
  "approximate": false,
  "gssp": true,
  "color": "#34B2C9",
  "image": {
    "file": "/images/segments/jurasico",
    "alt": { "es": "Reconstrucción de un saurópodo junto a helechos y coníferas" },
    "caption": { "es": "Los grandes saurópodos dominaron los paisajes del Jurásico." },
    "author": "Nombre del autor",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "sourceUrl": "https://commons.wikimedia.org/wiki/File:...",
    "modified": false
  },
  "summary": { "es": "..." },
  "climate": { "es": "..." },
  "life": { "es": "..." },
  "geography": { "es": "..." },
  "keyEvents": { "es": ["...", "..."] },
  "sources": [
    { "title": "Britannica: Jurassic Period", "url": "https://www.britannica.com/science/Jurassic-Period" }
  ]
}
```

## Reglas de integridad (test `data-integrity.test.ts`)

1. Todos los `id` son únicos y todos los `parentId` existen.
2. `startMa > endMa` en todos los segmentos.
3. Los hijos de un segmento cubren exactamente su rango: el primer hijo empieza en `startMa` del padre, el último termina en `endMa` del padre, y no hay huecos ni solapes entre hijos consecutivos (tolerancia 0,001 Ma).
4. `order` es consecutivo desde 0 entre hermanos y coincide con el orden por edad.
5. Jerarquía válida: eon → era → period → (subperiod) → epoch.
6. Toda imagen tiene `author`, `license`, `licenseUrl` y `sourceUrl`, y la licencia está en la lista permitida: CC0, Dominio público, CC BY (cualquier versión), CC BY-SA (cualquier versión). **No se admiten licencias NC (no comercial) ni ND (sin derivadas).**
7. Todo segmento tiene `summary` en español y al menos una fuente.
8. Colores en formato `#RRGGBB`.

## Formato de edades en la interfaz

- ≥ 1 Ma: "201,4 millones de años" (coma decimal, punto de miles: "4.567").
- < 1 Ma: en años: "11.700 años".
- Final 0: "hasta hoy".
- Si `approximate`: prefijo "≈".
