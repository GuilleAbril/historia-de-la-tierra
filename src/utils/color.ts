// Contraste automático de texto sobre el color de cada segmento (WCAG 2.x).

/** Negro puro: con él o con blanco, cualquier color llega a contraste AA (≥ 4,58:1). */
export const DARK_TEXT = '#000000'
/** Fondo de la app; se usa para atenuar bloques. */
export const APP_BG = '#14161A'
export const LIGHT_TEXT = '#FFFFFF'

function channel(c: number): number {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

/** Luminancia relativa de un color #RRGGBB. */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Devuelve el tono de texto (oscuro o claro) con más contraste sobre `bg`. */
export function pickTextColor(bg: string): 'dark' | 'light' {
  return contrastRatio(bg, DARK_TEXT) >= contrastRatio(bg, LIGHT_TEXT) ? 'dark' : 'light'
}

export function textColorFor(bg: string): string {
  return pickTextColor(bg) === 'dark' ? DARK_TEXT : LIGHT_TEXT
}

/** Mezcla un color con negro (amount 0-1) para degradados. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const f = (v: number) => Math.round(v * (1 - amount))
  const r = f((n >> 16) & 255)
  const g = f((n >> 8) & 255)
  const b = f(n & 255)
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()
}

/** Mezcla `hex` con `other` (amount 0-1 = proporción de `other`). */
export function mix(hex: string, other: string, amount: number): string {
  const a = parseInt(hex.slice(1), 16)
  const b = parseInt(other.slice(1), 16)
  const ch = (n: number, s: number) => (n >> s) & 255
  const m = (s: number) => Math.round(ch(a, s) * (1 - amount) + ch(b, s) * amount)
  return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1).toUpperCase()
}
