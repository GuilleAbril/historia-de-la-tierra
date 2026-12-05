import raw from './timeline.json'
import type { Localized, Segment } from './types'

/** Todos los segmentos (lista plana, tal como están en timeline.json). */
export const segments: Segment[] = raw as Segment[]

/** Edad de formación de la Tierra (inicio del Hádico), en millones de años. */
export const EARTH_AGE_MA = Math.max(...segments.map((s) => s.startMa))

const byId = new Map<string, Segment>(segments.map((s) => [s.id, s]))
const childrenByParent = new Map<string | null, Segment[]>()
for (const s of segments) {
  const list = childrenByParent.get(s.parentId) ?? []
  list.push(s)
  childrenByParent.set(s.parentId, list)
}
for (const list of childrenByParent.values()) list.sort((a, b) => a.order - b.order)

/** Texto en el idioma actual (de momento, solo español). */
export function loc<T>(value: Localized<T>): T
export function loc<T>(value: Localized<T> | undefined): T | undefined
export function loc<T>(value: Localized<T> | undefined): T | undefined {
  return value?.es
}

export function getById(id: string): Segment | undefined {
  return byId.get(id)
}

/** Los 4 eones, del más antiguo al más reciente. */
export function getRoots(): Segment[] {
  return childrenByParent.get(null) ?? []
}

/** Hijos ordenados del más antiguo al más reciente. */
export function getChildren(id: string): Segment[] {
  return childrenByParent.get(id) ?? []
}

export function getParent(seg: Segment): Segment | undefined {
  return seg.parentId ? byId.get(seg.parentId) : undefined
}

/** Antepasados desde el eón hasta el padre (sin incluir el propio segmento). */
export function getAncestors(seg: Segment): Segment[] {
  const out: Segment[] = []
  let p = getParent(seg)
  while (p) {
    out.unshift(p)
    p = getParent(p)
  }
  return out
}

/** Hermanos (incluido el propio segmento), ordenados por edad. */
export function getSiblings(seg: Segment): Segment[] {
  return childrenByParent.get(seg.parentId) ?? []
}

/**
 * Segmentos contiguos en el tiempo del mismo nivel (rank), aunque tengan
 * otro padre: el siguiente del Jurásico Superior es el Cretácico Inferior.
 */
export function getPrevNext(seg: Segment): { prev?: Segment; next?: Segment } {
  const sameRank = segments.filter((s) => s.rank === seg.rank).sort((a, b) => b.startMa - a.startMa)
  const i = sameRank.findIndex((s) => s.id === seg.id)
  return { prev: sameRank[i - 1], next: sameRank[i + 1] }
}

/** Slugs desde el eón hasta el segmento: ["fanerozoico", "mesozoico", "jurasico"]. */
export function getPath(seg: Segment): string[] {
  return [...getAncestors(seg), seg].map((s) => s.slug)
}

/** URL de un segmento: "/fanerozoico/mesozoico/jurasico". */
export function getUrl(seg: Segment): string {
  return '/' + getPath(seg).join('/')
}

/**
 * Busca un segmento por la ruta de slugs.
 *  - `exact`: la ruta coincide con la jerarquía.
 *  - `canonical`: el último slug existe pero la ruta no es la correcta (hay que redirigir).
 *  - `undefined`: no existe.
 */
export function findByPath(slugs: string[]): { segment: Segment; exact: boolean } | undefined {
  const clean = slugs.filter(Boolean)
  if (clean.length === 0) return undefined
  const last = clean[clean.length - 1]
  const segment = segments.find((s) => s.slug === last)
  if (!segment) return undefined
  const path = getPath(segment)
  const exact = path.length === clean.length && path.every((p, i) => p === clean[i])
  return { segment, exact }
}

/** Duración en millones de años, sin ruido de coma flotante. */
export function durationMa(seg: Pick<Segment, 'startMa' | 'endMa'>): number {
  return Math.round((seg.startMa - seg.endMa) * 1e6) / 1e6
}
