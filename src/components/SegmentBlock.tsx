import { motion, type TargetAndTransition } from 'framer-motion'
import { forwardRef, memo } from 'react'
import { Link } from 'react-router-dom'
import { getUrl, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { APP_BG, mix, textColorFor } from '../utils/color'
import { formatAriaRange, formatRangeShort } from '../utils/format'

const MotionLink = motion.create(Link)

export type BlockState = 'normal' | 'current' | 'dimmed'

interface Props {
  segment: Segment
  /** Fracción de la franja (0-1). */
  width: number
  size: 'stage' | 'context'
  state?: BlockState
  /** Identificador compartido para la animación de zoom (Framer Motion). */
  layoutId?: string
  /** Animación de entrada; `false` para no animar (p. ej. si viene de un zoom). */
  initial?: false | TargetAndTransition
  delay?: number
  onHover?: (segment: Segment, el: HTMLElement | null) => void
}

/**
 * Bloque individual de una franja: un enlace con el color oficial ICS del segmento.
 *
 * Va envuelto en `memo`: al pasar el ratón la franja cambia el tooltip y se vuelve a
 * renderizar, y si los bloques se renderizaran también, Framer Motion les reaplicaría
 * el estado inicial (`initial`) y repetirían la entrada en cascada. Por eso todas sus
 * props deben ser estables (objeto `initial` constante, `onHover` con useCallback).
 */
export const SegmentBlock = memo(
  forwardRef<HTMLAnchorElement, Props>(function SegmentBlock(
    { segment, width, size, state = 'normal', layoutId, initial, delay = 0, onHover },
    ref,
  ) {
    const name = loc(segment.name)
    const isCurrent = state === 'current'
    const dimmed = state === 'dimmed'
    // Atenuado: se oscurece el fondo (como un 50 % de opacidad sobre el fondo de la app)
    // y se recalcula el color del texto para mantener el contraste AA.
    const bg = dimmed ? mix(segment.color, APP_BG, 0.5) : segment.color
    const fg = textColorFor(bg)
    const tall = size === 'stage'

    return (
      <MotionLink
        ref={ref}
        to={getUrl(segment)}
        layoutId={layoutId}
        data-segment-block=""
        aria-label={formatAriaRange(name, segment)}
        aria-current={isCurrent ? 'page' : undefined}
        initial={initial}
        animate={{ opacity: 1, y: isCurrent ? -3 : 0, backgroundColor: bg, color: fg }}
        whileHover={
          dimmed
            ? { backgroundColor: segment.color, color: textColorFor(segment.color) }
            : undefined
        }
        transition={{
          default: { duration: 0.25, delay },
          layout: { duration: 0.45, ease: 'easeInOut' },
        }}
        onMouseEnter={(e) => onHover?.(segment, e.currentTarget)}
        onMouseLeave={() => onHover?.(segment, null)}
        onFocus={(e) => onHover?.(segment, e.currentTarget)}
        onBlur={() => onHover?.(segment, null)}
        onClick={() => onHover?.(segment, null)}
        className={[
          '@container relative flex shrink-0 snap-start flex-col justify-end overflow-hidden no-underline',
          'border-r border-black/35 last:border-r-0 outline-offset-[-3px]',
          tall
            ? 'min-h-20 p-2 max-sm:min-w-24 sm:min-h-24 sm:p-2.5'
            : 'h-11 px-2 py-1 max-sm:min-w-20',
          isCurrent
            ? 'z-10 shadow-[0_6px_14px_rgb(0_0_0/0.6)] ring-2 ring-inset ring-white/85'
            : '',
        ].join(' ')}
        style={{ flexBasis: `${width * 100}%` }}
      >
        <motion.span
          layout="position"
          className={[
            'hidden truncate leading-tight font-semibold @min-[3.5rem]:block',
            tall ? 'font-serif text-sm sm:text-base' : 'text-xs',
          ].join(' ')}
        >
          {name}
        </motion.span>
        {tall && (
          <motion.span
            layout="position"
            className="tabular hidden truncate text-[0.7rem] @min-[7.5rem]:block"
          >
            {formatRangeShort(segment)}
          </motion.span>
        )}
      </MotionLink>
    )
  }),
)
