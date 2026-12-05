// Tipos del modelo de datos (ver docs/plan-app-geologica/03-modelo-datos.md).
// Diferencias con el documento, anotadas en DECISIONES.md:
//  - `image` es opcional hasta la fase 4 (sin imagen se muestra un degradado del color).
//  - `Source.url` es opcional: algunas fuentes son artículos citados sin enlace.
//  - `endApproximate` indica que la edad final es aproximada (la ICS la marca con "~").

export type Rank = 'eon' | 'era' | 'period' | 'subperiod' | 'epoch'

export interface Localized<T = string> {
  es: T
  en?: T // para la futura versión en inglés
}

export interface ImageInfo {
  file: string // ruta local sin extensión ni tamaño: "/images/segments/jurasico"
  alt: Localized // texto alternativo descriptivo
  caption: Localized // pie de foto
  author: string // autor tal como pide la licencia
  license: string // "CC BY-SA 4.0", "CC0", "Dominio público"...
  licenseUrl: string
  sourceUrl: string // página del fichero en Commons u otra fuente
  modified?: boolean // true si se ha recortado/editado (CC BY-SA lo exige indicar)
}

export interface Source {
  title: string
  url?: string
}

export interface Segment {
  id: string // único, igual que el slug: "jurasico"
  slug: string // usado en la URL
  rank: Rank
  parentId: string | null
  order: number // posición entre hermanos, 0 = el más antiguo
  name: Localized // "Jurásico"
  startMa: number // inicio (más antiguo), millones de años
  endMa: number // final (más reciente)
  uncertaintyMa?: number // ± de la edad de inicio, si la ICS lo da
  approximate?: boolean // true si la ICS marca la edad de inicio con "~"
  endApproximate?: boolean // true si la ICS marca la edad final con "~"
  gssp?: boolean // true si la base está definida por un GSSP ("clavo dorado")
  color: string // color oficial ICS (hex)
  image?: ImageInfo
  summary: Localized // 2-3 frases
  climate?: Localized
  life?: Localized // fauna y flora
  geography?: Localized
  keyEvents?: Localized<string[]>
  stages?: Localized<string[]> // pisos/edades (solo en épocas)
  sources: Source[]
}
