// Formato de edades (ver 03-modelo-datos.md, "Formato de edades en la interfaz").
// Se formatea a mano porque Intl en es-ES no agrupa los números de 4 cifras ("4567").

import type { Rank, Segment } from '../data/types'

/** Número en formato español: punto de miles y coma decimal. "4.567", "201,4". */
export function formatNumber(n: number, maxDecimals = 3): string {
  const factor = 10 ** maxDecimals
  const rounded = Math.round(n * factor) / factor
  const [int, dec] = String(Math.abs(rounded)).split('.')
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return (rounded < 0 ? '-' : '') + grouped + (dec ? ',' + dec : '')
}

/** Años a partir de millones de años, redondeado a la unidad. */
function maToYears(ma: number): number {
  return Math.round(ma * 1e6)
}

/**
 * Edad legible: "201,4 millones de años", "11.700 años", "hoy".
 * `approximate` antepone "≈".
 */
export function formatAge(ma: number, approximate = false): string {
  const prefix = approximate ? '≈' : ''
  if (ma === 0) return 'hoy'
  if (ma >= 1) return `${prefix}${formatNumber(ma)} millones de años`
  return `${prefix}${formatNumber(maToYears(ma), 0)} años`
}

/** Edad corta para franjas: "201,4 Ma", "11.700 años", "hoy". */
export function formatAgeShort(ma: number, approximate = false): string {
  const prefix = approximate ? '≈' : ''
  if (ma === 0) return 'hoy'
  if (ma >= 1) return `${prefix}${formatNumber(ma)} Ma`
  return `${prefix}${formatNumber(maToYears(ma), 0)} años`
}

type Ages = Pick<Segment, 'startMa' | 'endMa' | 'approximate' | 'endApproximate'>

/** Rango legible: "201,4 – 145 millones de años", "2,58 millones de años – 11.700 años", "538,8 millones de años – hasta hoy". */
export function formatRange(seg: Ages): string {
  const start = seg.approximate ? '≈' : ''
  const end = seg.endApproximate ? '≈' : ''
  if (seg.endMa === 0) return `${formatAge(seg.startMa, seg.approximate)} – hasta hoy`
  if (seg.startMa >= 1 && seg.endMa >= 1) {
    return `${start}${formatNumber(seg.startMa)} – ${end}${formatNumber(seg.endMa)} millones de años`
  }
  if (seg.startMa < 1 && seg.endMa < 1) {
    return `${start}${formatNumber(maToYears(seg.startMa), 0)} – ${end}${formatNumber(maToYears(seg.endMa), 0)} años`
  }
  return `${formatAge(seg.startMa, seg.approximate)} – ${formatAge(seg.endMa, seg.endApproximate)}`
}

/** Rango corto para franjas: "201,4 – 145 Ma". */
export function formatRangeShort(seg: Ages): string {
  return `${formatAgeShort(seg.startMa, seg.approximate)} – ${formatAgeShort(seg.endMa, seg.endApproximate)}`
}

/** Texto para aria-label: "Jurásico, de 201,4 a 145 millones de años". */
export function formatAriaRange(name: string, seg: Ages): string {
  if (seg.endMa === 0) {
    return `${name}, desde hace ${formatAge(seg.startMa, seg.approximate)} hasta hoy`
  }
  if (seg.startMa >= 1 && seg.endMa >= 1) {
    return `${name}, de ${formatNumber(seg.startMa)} a ${formatNumber(seg.endMa)} millones de años`
  }
  return `${name}, de ${formatAge(seg.startMa)} a ${formatAge(seg.endMa)}`
}

/** Duración: "56,4 millones de años", "11.700 años". */
export function formatDuration(ma: number): string {
  return formatAge(ma).replace(/^hoy$/, '0 años')
}

const RANK_NAMES: Record<Rank, string> = {
  eon: 'Eón',
  era: 'Era',
  period: 'Periodo',
  subperiod: 'Subperiodo',
  epoch: 'Época',
}

const RANK_PLURAL: Record<Rank, string> = {
  eon: 'eones',
  era: 'eras',
  period: 'periodos',
  subperiod: 'subperiodos',
  epoch: 'épocas',
}

export function rankName(rank: Rank): string {
  return RANK_NAMES[rank]
}

export function rankPlural(rank: Rank): string {
  return RANK_PLURAL[rank]
}

/** Porcentaje de la historia de la Tierra: "12 %", "0,3 %", "<0,01 %". */
export function formatPercent(fraction: number): string {
  const pct = fraction * 100
  if (pct >= 10) return `${formatNumber(pct, 0)} %`
  if (pct >= 0.1) return `${formatNumber(pct, 1)} %`
  if (pct >= 0.01) return `${formatNumber(pct, 2)} %`
  return '<0,01 %'
}
