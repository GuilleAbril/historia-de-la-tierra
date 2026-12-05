import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { durationMa, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { useScaleMode } from '../hooks/useScaleMode'
import { formatRange, rankName } from '../utils/format'
import { computeWidths } from '../utils/widths'
import { firstSentence } from '../utils/text'
import { RichText } from './RichText'
import { SegmentBlock, type BlockState } from './SegmentBlock'

interface Props {
  /** Segmentos hermanos, del más antiguo (izquierda) al más reciente (derecha). */
  segments: Segment[]
  size: 'stage' | 'context'
  label: string
  /** Segmento resaltado (los demás se atenúan). */
  currentId?: string
  /** Si se indica, cada bloque usa `${layoutPrefix}${id}` como layoutId (zoom animado). */
  layoutPrefix?: string
  /** Aparición en cascada de los bloques (stagger de 40 ms). */
  stagger?: boolean
  /** Bloque que llega por zoom inverso: no se anima su entrada. */
  arrivingId?: string
}

interface Hover {
  segment: Segment
  rect: DOMRect
}

// Estado de partida de la entrada en cascada. Tiene que ser un objeto estable: si se
// crea uno nuevo en cada render (p. ej. al cambiar el tooltip), Framer Motion vuelve a
// aplicarlo y todos los bloques repiten la animación de entrada.
const ENTER = { opacity: 0, y: 10 }

/** Franja horizontal de bloques en modo proporcional o equilibrado. */
export function TimelineBar({
  segments,
  size,
  label,
  currentId,
  layoutPrefix,
  stagger,
  arrivingId,
}: Props) {
  const { mode } = useScaleMode()
  const widths = computeWidths(segments.map(durationMa), mode)
  const [hover, setHover] = useState<Hover | null>(null)

  const onHover = useCallback((segment: Segment, el: HTMLElement | null) => {
    setHover(el ? { segment, rect: el.getBoundingClientRect() } : null)
  }, [])

  return (
    <>
      <div
        role="group"
        aria-label={label}
        data-bar=""
        className={[
          'bar-scroll flex w-full overflow-x-auto',
          size === 'stage' ? 'rounded-lg' : 'rounded-md pt-1 pb-3',
        ].join(' ')}
      >
        {segments.map((s, i) => {
          const state: BlockState = !currentId
            ? 'normal'
            : s.id === currentId
              ? 'current'
              : 'dimmed'
          const animateIn = stagger && s.id !== arrivingId
          return (
            <SegmentBlock
              key={s.id}
              segment={s}
              width={widths[i]}
              size={size}
              state={state}
              layoutId={layoutPrefix ? `${layoutPrefix}${s.id}` : undefined}
              initial={animateIn ? ENTER : false}
              delay={animateIn ? 0.15 + i * 0.04 : 0}
              onHover={onHover}
            />
          )
        })}
      </div>
      {hover && <Tooltip hover={hover} />}
    </>
  )
}

/** Tooltip con nombre, rango y una línea de resumen (en un portal para que no lo recorte la franja). */
function Tooltip({ hover }: { hover: Hover }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ left: number; top: number; below: boolean } | null>(null)
  const { segment, rect } = hover

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const w = el.offsetWidth
    const h = el.offsetHeight
    const margin = 8
    const center = rect.left + rect.width / 2
    const left = Math.min(Math.max(center - w / 2, margin), window.innerWidth - w - margin)
    const below = rect.top - h - margin < 0
    setPos({ left, top: below ? rect.bottom + margin : rect.top - h - margin, below })
  }, [rect])

  return createPortal(
    <div
      ref={ref}
      role="tooltip"
      className="pointer-events-none fixed z-50 w-72 max-w-[calc(100vw-1rem)] rounded-lg border border-line bg-surface-2/95 p-3 text-sm shadow-xl backdrop-blur"
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? -9999 }}
    >
      <div className="flex items-center gap-2">
        <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: segment.color }} />
        <span className="font-serif text-base font-semibold">{loc(segment.name)}</span>
        <span className="ml-auto text-xs text-muted">{rankName(segment.rank)}</span>
      </div>
      <div className="tabular mt-0.5 text-xs text-muted">{formatRange(segment)}</div>
      <p className="mt-1.5 leading-snug">
        <RichText text={firstSentence(loc(segment.summary))} />
      </p>
    </div>,
    document.body,
  )
}
