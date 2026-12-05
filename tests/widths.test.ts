import { describe, expect, it } from 'vitest'
import { durationMa, getRoots } from '../src/data/timeline'
import { computeWidths, MIN_BALANCED } from '../src/utils/widths'

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

describe('anchos de la franja', () => {
  const eons = getRoots().map(durationMa)

  it('modo proporcional: ancho = duración / total', () => {
    const w = computeWidths(eons, 'proportional')
    expect(sum(w)).toBeCloseTo(1)
    expect(w[3]).toBeCloseTo(538.8 / 4567, 5)
  })

  it('modo equilibrado: todos llegan al mínimo y suman 1', () => {
    const w = computeWidths([1000, 1, 1, 1], 'balanced')
    expect(sum(w)).toBeCloseTo(1)
    for (const x of w) expect(x).toBeGreaterThanOrEqual(MIN_BALANCED - 1e-9)
    expect(w[0]).toBeCloseTo(1 - 3 * MIN_BALANCED)
  })

  it('modo equilibrado respeta el orden relativo de los bloques grandes', () => {
    const w = computeWidths(eons, 'balanced')
    expect(sum(w)).toBeCloseTo(1)
    expect(w[2]).toBeGreaterThan(w[1]) // Proterozoico > Arcaico
  })
})
