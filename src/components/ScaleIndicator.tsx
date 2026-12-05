import { motion } from 'framer-motion'
import { durationMa, EARTH_AGE_MA, getRoots, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { t } from '../i18n'
import { formatAgeShort, formatPercent } from '../utils/format'

/**
 * Mini-franja "Estás aquí": los 4.567 Ma completos a escala real, con la
 * posición del segmento actual marcada, para no perder la noción de escala.
 */
export function ScaleIndicator({ segment }: { segment: Segment }) {
  const eons = getRoots()
  const left = ((EARTH_AGE_MA - segment.startMa) / EARTH_AGE_MA) * 100
  const share = durationMa(segment) / EARTH_AGE_MA
  const width = share * 100

  return (
    <figure className="rounded-xl border border-line bg-surface px-3 py-2.5 sm:px-4">
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <span>
          <span className="font-semibold text-accent">{t('indicator.label')}:</span>{' '}
          {loc(segment.name)}
        </span>
        <span className="tabular text-muted">
          {t('indicator.share', { percent: formatPercent(share) })}
        </span>
      </figcaption>
      <div className="relative h-3" aria-hidden="true">
        <div className="flex h-full overflow-hidden rounded-full opacity-60">
          {eons.map((e) => (
            <div
              key={e.id}
              style={{
                flexBasis: `${(durationMa(e) / EARTH_AGE_MA) * 100}%`,
                backgroundColor: e.color,
              }}
            />
          ))}
        </div>
        <motion.div
          className="absolute -inset-y-1 rounded-sm bg-white shadow-[0_0_0_2px_var(--color-accent),0_0_10px_var(--color-accent)]"
          initial={false}
          animate={{ left: `${left}%`, width: `max(4px, ${width}%)` }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
        />
      </div>
      <div
        className="tabular mt-1 flex justify-between text-[0.7rem] text-muted"
        aria-hidden="true"
      >
        <span>{formatAgeShort(EARTH_AGE_MA)}</span>
        <span>{formatAgeShort(0)}</span>
      </div>
    </figure>
  )
}
