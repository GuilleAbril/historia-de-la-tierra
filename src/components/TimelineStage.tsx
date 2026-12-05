import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { EARTH_AGE_MA, getChildren, getRoots, getSiblings, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { capitalize, t } from '../i18n'
import { textColorFor } from '../utils/color'
import { formatRange, rankName, rankPlural } from '../utils/format'
import { ScaleToggle } from './ScaleToggle'
import { TimelineBar } from './TimelineBar'

/**
 * Último segmento mostrado en el escenario. Se guarda fuera del componente para
 * saber de dónde venimos aunque la página cambie (portada ↔ segmento).
 */
let lastStageId = 'root'
const ROOT = 'root'
const LAYOUT_PREFIX = 'seg-'

/**
 * Escenario de la línea del tiempo con zoom animado.
 *
 * El segmento actual ocupa toda la franja y sus hijos aparecen dentro, en cascada.
 * Cada bloque comparte `layoutId` con su versión ampliada, así que al entrar en un
 * hijo Framer Motion lo expande hasta ocupar el escenario, y al subir de nivel el
 * escenario se encoge hasta su hueco (animación inversa).
 */
export function TimelineStage({ segment }: { segment: Segment | null }) {
  const stageId = segment?.id ?? ROOT
  const [nav, setNav] = useState({ current: stageId, previous: lastStageId })
  if (nav.current !== stageId) setNav({ current: stageId, previous: nav.current })
  useEffect(() => {
    lastStageId = stageId
  }, [stageId])

  // Con prefers-reduced-motion no hay zoom (sin layoutId): solo fundidos de opacidad.
  // MotionConfig reducedMotion="user" no desactiva las animaciones de layoutId.
  const reduceMotion = useReducedMotion() ?? false
  const previous = nav.previous
  const children = segment ? getChildren(segment.id) : getRoots()
  const parentStageId = segment ? (segment.parentId ?? ROOT) : null
  // Si venimos del padre, el escenario llega por zoom desde su bloque: no se anima la entrada.
  const zoomingIn = !reduceMotion && previous !== stageId && previous === parentStageId
  const firstVisit = previous === stageId

  const color = segment?.color ?? '#1F2228'
  const fg = segment ? textColorFor(color) : undefined
  const childRank = children[0]?.rank
  const siblings = segment ? getSiblings(segment) : []

  return (
    <section aria-label={t('stage.label')} className="space-y-2">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <p className="text-xs text-muted max-sm:hidden">{t('stage.keys')}</p>
        <ScaleToggle />
      </div>

      {segment && siblings.length > 1 && (
        <TimelineBar
          segments={siblings}
          size="context"
          currentId={segment.id}
          label={t('stage.siblings', { rank: capitalize(rankPlural(segment.rank)) })}
        />
      )}

      <motion.div
        key={stageId}
        layoutId={reduceMotion ? undefined : LAYOUT_PREFIX + stageId}
        initial={zoomingIn || firstVisit ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ layout: { duration: 0.45, ease: 'easeInOut' }, opacity: { duration: 0.3 } }}
        className={[
          'relative overflow-hidden p-1.5 sm:p-2',
          segment ? 'shadow-lg shadow-black/40' : 'border border-line',
        ].join(' ')}
        style={{ backgroundColor: color, color: fg, borderRadius: 14 }}
      >
        <motion.div
          layout="position"
          className="flex flex-wrap items-baseline gap-x-3 px-1.5 pt-0.5 pb-2 sm:px-2"
        >
          <p className="font-serif text-lg leading-tight font-semibold sm:text-xl">
            {segment ? loc(segment.name) : t('stage.root')}
          </p>
          <span className="tabular text-xs font-medium sm:text-sm">
            {segment
              ? `${rankName(segment.rank)} · ${formatRange(segment)}`
              : formatRange({ startMa: EARTH_AGE_MA, endMa: 0, approximate: true })}
          </span>
        </motion.div>

        {children.length > 0 ? (
          <TimelineBar
            key={stageId}
            segments={children}
            size="stage"
            layoutPrefix={reduceMotion ? undefined : LAYOUT_PREFIX}
            stagger
            arrivingId={reduceMotion ? undefined : previous}
            label={t('stage.children', {
              children: capitalize(rankPlural(childRank!)),
              name: segment ? loc(segment.name) : t('stage.root'),
            })}
          />
        ) : (
          <motion.p
            initial={firstVisit ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            className="mx-0.5 rounded-lg bg-bg/85 px-3 py-6 text-center text-sm font-medium text-text sm:py-8"
          >
            {t('stage.leaf')}
          </motion.p>
        )}
      </motion.div>
    </section>
  )
}
