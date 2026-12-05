import { describe, expect, it } from 'vitest'
import { durationMa, findByPath, getById, getPrevNext } from '../src/data/timeline'
import {
  formatAge,
  formatAriaRange,
  formatNumber,
  formatRange,
  formatRangeShort,
} from '../src/utils/format'
import { pickTextColor } from '../src/utils/color'

describe('formato de edades', () => {
  it('usa punto de miles y coma decimal', () => {
    expect(formatNumber(4567)).toBe('4.567')
    expect(formatNumber(201.4)).toBe('201,4')
    expect(formatNumber(251.902)).toBe('251,902')
  })

  it('pasa a años por debajo de 1 Ma y dice "hasta hoy" al final', () => {
    expect(formatAge(0.0117)).toBe('11.700 años')
    expect(formatRange(getById('holoceno')!)).toBe('11.700 años – hasta hoy')
    expect(formatRange(getById('pleistoceno')!)).toBe('2,58 millones de años – 11.700 años')
    expect(formatRange(getById('jurasico')!)).toBe('201,4 – ≈145 millones de años')
    expect(formatRange(getById('hadico')!)).toBe('≈4.567 – 4.031 millones de años')
    expect(formatRangeShort(getById('fanerozoico')!)).toBe('538,8 Ma – hoy')
  })

  it('genera aria-label legibles', () => {
    expect(formatAriaRange('Jurásico', getById('jurasico')!)).toBe(
      'Jurásico, de 201,4 a 145 millones de años',
    )
  })

  it('calcula duraciones sin ruido de coma flotante', () => {
    expect(durationMa(getById('jurasico')!)).toBe(56.4)
    expect(formatAge(durationMa(getById('holoceno')!))).toBe('11.700 años')
  })
})

describe('helpers de navegación', () => {
  it('findByPath valida la ruta completa', () => {
    expect(findByPath(['fanerozoico', 'mesozoico', 'jurasico'])).toMatchObject({ exact: true })
    expect(findByPath(['jurasico'])).toMatchObject({ exact: false })
    expect(findByPath(['fanerozoico', 'nada'])).toBeUndefined()
  })

  it('getPrevNext cruza de un padre a otro', () => {
    const { prev, next } = getPrevNext(getById('jurasico-superior')!)
    expect(prev?.id).toBe('jurasico-medio')
    expect(next?.id).toBe('cretacico-inferior')
    expect(getPrevNext(getById('hadico')!).prev).toBeUndefined()
  })
})

describe('contraste del texto', () => {
  it('elige negro sobre colores claros y blanco sobre oscuros', () => {
    expect(pickTextColor('#FFFF00')).toBe('dark')
    expect(pickTextColor('#AE027E')).toBe('light')
  })
})

describe('contraste AA en todos los bloques', () => {
  it('el texto elegido llega a 4,5:1 sobre cada color ICS, normal y atenuado', async () => {
    const { segments } = await import('../src/data/timeline')
    const { APP_BG, contrastRatio, mix, textColorFor } = await import('../src/utils/color')
    const fails: string[] = []
    for (const s of segments) {
      for (const bg of [s.color, mix(s.color, APP_BG, 0.5)]) {
        const ratio = contrastRatio(bg, textColorFor(bg))
        if (ratio < 4.5) fails.push(`${s.id} ${bg} ${ratio.toFixed(2)}`)
      }
    }
    expect(fails).toEqual([])
  })
})
