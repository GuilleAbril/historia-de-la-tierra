// Anchos de los bloques de una franja (ver "Lógica de la franja" en 02-arquitectura.md).

export type ScaleMode = 'balanced' | 'proportional'

/** Ancho mínimo de cada bloque en modo equilibrado (fracción de la franja). */
export const MIN_BALANCED = 0.08

/**
 * Devuelve la fracción de la franja (0-1) que ocupa cada duración.
 *  - proporcional: duración / duración total.
 *  - equilibrado: max(mínimo, proporcional), renormalizado para que sume 1.
 */
export function computeWidths(durations: number[], mode: ScaleMode, min = MIN_BALANCED): number[] {
  const n = durations.length
  if (n === 0) return []
  const total = durations.reduce((a, b) => a + b, 0)
  const proportional = durations.map((d) => (total > 0 ? d / total : 1 / n))
  if (mode === 'proportional') return proportional
  if (n * min >= 1) return durations.map(() => 1 / n)

  // Los bloques por debajo del mínimo se fijan en el mínimo; el resto se reparte
  // proporcionalmente el espacio que queda. Se repite hasta que nadie quede por debajo.
  const fixed = new Set<number>()
  for (;;) {
    const freeShare = 1 - fixed.size * min
    const freeTotal = proportional.reduce((acc, p, i) => (fixed.has(i) ? acc : acc + p), 0)
    let changed = false
    const widths = proportional.map((p, i) => {
      if (fixed.has(i)) return min
      const w = freeTotal > 0 ? (p / freeTotal) * freeShare : freeShare / (n - fixed.size)
      if (w < min) {
        fixed.add(i)
        changed = true
      }
      return w
    })
    if (!changed) return widths
  }
}
