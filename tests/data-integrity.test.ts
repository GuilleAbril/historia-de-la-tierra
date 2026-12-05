import { describe, expect, it } from 'vitest'
import { getChildren, getRoots, segments } from '../src/data/timeline'
import type { Rank, Segment } from '../src/data/types'

const TOLERANCE = 0.001
const byId = new Map(segments.map((s) => [s.id, s]))

/** Rangos de hijo permitidos para cada rango de padre (regla 5). */
const ALLOWED_CHILD: Record<Rank, Rank[]> = {
  eon: ['era'],
  era: ['period'],
  period: ['subperiod', 'epoch'],
  subperiod: ['epoch'],
  epoch: [],
}

const ALLOWED_LICENSES = [
  /^CC0( 1\.0)?$/,
  /^Dominio público$/i,
  /^Public domain$/i,
  // Cualquier versión, incluidas las adaptadas a un país ("CC BY-SA 3.0 DE").
  /^CC BY( \d\.\d( [A-Z]{2,3})?)?$/,
  /^CC BY-SA( \d\.\d( [A-Z]{2,3})?)?$/,
]

describe('integridad de timeline.json', () => {
  it('tiene los segmentos esperados por la especificación', () => {
    const count = (r: Rank) => segments.filter((s) => s.rank === r).length
    expect(count('eon')).toBe(4)
    expect(count('era')).toBe(10)
    expect(count('period')).toBe(22)
    expect(count('subperiod')).toBe(2)
    expect(count('epoch')).toBe(38)
    expect(getRoots().map((s) => s.id)).toEqual([
      'hadico',
      'arcaico',
      'proterozoico',
      'fanerozoico',
    ])
  })

  it('1 · los id son únicos y todos los parentId existen', () => {
    const ids = segments.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of segments) {
      if (s.parentId !== null) expect(byId.has(s.parentId), `${s.id} → ${s.parentId}`).toBe(true)
      expect(s.slug, s.id).toBe(s.id)
      expect(s.slug).toMatch(/^[a-z0-9-]+$/)
    }
  })

  it('2 · startMa > endMa en todos los segmentos', () => {
    for (const s of segments) expect(s.startMa, s.id).toBeGreaterThan(s.endMa)
  })

  it('3 · los hijos cubren exactamente el rango del padre, sin huecos ni solapes', () => {
    const check = (parent: Pick<Segment, 'id' | 'startMa' | 'endMa'>, kids: Segment[]) => {
      if (kids.length === 0) return
      expect(Math.abs(kids[0].startMa - parent.startMa), `inicio de ${parent.id}`).toBeLessThan(
        TOLERANCE,
      )
      expect(Math.abs(kids.at(-1)!.endMa - parent.endMa), `final de ${parent.id}`).toBeLessThan(
        TOLERANCE,
      )
      for (let i = 1; i < kids.length; i++) {
        expect(
          Math.abs(kids[i - 1].endMa - kids[i].startMa),
          `${kids[i - 1].id} → ${kids[i].id}`,
        ).toBeLessThan(TOLERANCE)
      }
    }
    for (const s of segments) check(s, getChildren(s.id))
    // Los eones cubren toda la historia de la Tierra hasta hoy.
    const roots = getRoots()
    check({ id: 'Tierra', startMa: roots[0].startMa, endMa: 0 }, roots)
  })

  it('4 · order es consecutivo desde 0 y coincide con el orden por edad', () => {
    const groups = new Map<string | null, Segment[]>()
    for (const s of segments) groups.set(s.parentId, [...(groups.get(s.parentId) ?? []), s])
    for (const [parent, kids] of groups) {
      const byOrder = [...kids].sort((a, b) => a.order - b.order)
      expect(
        byOrder.map((k) => k.order),
        `orden en ${parent}`,
      ).toEqual(kids.map((_, i) => i))
      const byAge = [...kids].sort((a, b) => b.startMa - a.startMa)
      expect(
        byOrder.map((k) => k.id),
        `edad en ${parent}`,
      ).toEqual(byAge.map((k) => k.id))
    }
  })

  it('5 · la jerarquía es eon → era → period → (subperiod) → epoch', () => {
    for (const s of segments) {
      if (s.parentId === null) {
        expect(s.rank, s.id).toBe('eon')
        continue
      }
      const parent = byId.get(s.parentId)!
      expect(
        ALLOWED_CHILD[parent.rank],
        `${parent.id} (${parent.rank}) → ${s.id} (${s.rank})`,
      ).toContain(s.rank)
    }
    // Todos los hijos de un mismo padre tienen el mismo rango.
    for (const s of segments) {
      const ranks = new Set(getChildren(s.id).map((k) => k.rank))
      expect(ranks.size, s.id).toBeLessThanOrEqual(1)
    }
  })

  it('6 · toda imagen tiene atribución completa y licencia permitida (sin NC ni ND)', () => {
    for (const s of segments) {
      if (!s.image) continue // sin imagen elegida todavía: se muestra el degradado
      const img = s.image
      expect(img.author, s.id).toBeTruthy()
      expect(img.licenseUrl, s.id).toMatch(/^https?:\/\//)
      expect(img.sourceUrl, s.id).toMatch(/^https?:\/\//)
      expect(img.alt.es, s.id).toBeTruthy()
      expect(img.caption.es, s.id).toBeTruthy()
      expect(img.file, s.id).toBe(`/images/segments/${s.id}`)
      expect(img.license, s.id).not.toMatch(/NC|ND/)
      expect(
        ALLOWED_LICENSES.some((re) => re.test(img.license)),
        `${s.id}: ${img.license}`,
      ).toBe(true)
    }
  })

  it('7 · todo segmento tiene resumen en español y al menos una fuente', () => {
    for (const s of segments) {
      expect(s.summary.es.trim().length, s.id).toBeGreaterThan(20)
      expect(s.sources.length, s.id).toBeGreaterThan(0)
      for (const src of s.sources) {
        expect(src.title, s.id).toBeTruthy()
        if (src.url) expect(src.url, s.id).toMatch(/^https?:\/\//)
      }
    }
  })

  it('8 · los colores están en formato #RRGGBB', () => {
    for (const s of segments) expect(s.color, s.id).toMatch(/^#[0-9A-F]{6}$/)
  })

  it('las marcas de edad aproximada son coherentes entre segmentos contiguos', () => {
    for (const s of segments) {
      const kids = getChildren(s.id)
      for (let i = 1; i < kids.length; i++) {
        expect(!!kids[i - 1].endApproximate, `${kids[i - 1].id} → ${kids[i].id}`).toBe(
          !!kids[i].approximate,
        )
      }
    }
  })

  it('solo las épocas tienen pisos/edades', () => {
    for (const s of segments) {
      if (s.stages) expect(s.rank, s.id).toBe('epoch')
      if (s.rank === 'epoch') expect(s.stages, s.id).toBeDefined()
    }
  })
})
