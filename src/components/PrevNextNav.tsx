import { Link } from 'react-router-dom'
import { getPrevNext, getUrl, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { capitalize, t } from '../i18n'
import { formatRangeShort, rankName, rankPlural } from '../utils/format'

function NavLink({ seg, dir }: { seg: Segment; dir: 'prev' | 'next' }) {
  const isPrev = dir === 'prev'
  return (
    <Link
      to={getUrl(seg)}
      rel={isPrev ? 'prev' : 'next'}
      className={[
        'group flex flex-1 items-center gap-3 rounded-xl border border-line bg-surface p-4 no-underline transition hover:border-accent hover:bg-surface-2',
        isPrev ? '' : 'flex-row-reverse text-right',
      ].join(' ')}
    >
      <span aria-hidden="true" className="text-2xl text-muted group-hover:text-accent">
        {isPrev ? '←' : '→'}
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-muted">
          {t(isPrev ? 'nav.prev' : 'nav.next')} · {rankName(seg.rank).toLowerCase()}
        </span>
        <span className="flex items-center gap-2 font-serif text-lg font-semibold">
          <span className="size-3 shrink-0 rounded-sm" style={{ backgroundColor: seg.color }} />
          {loc(seg.name)}
        </span>
        <span className="tabular block text-xs text-muted">{formatRangeShort(seg)}</span>
      </span>
    </Link>
  )
}

/** Botones para ir al segmento contiguo en el tiempo del mismo nivel. */
export function PrevNextNav({ segment }: { segment: Segment }) {
  const { prev, next } = getPrevNext(segment)
  if (!prev && !next) return null
  return (
    <nav
      aria-label={t('nav.prevNext', { rank: capitalize(rankPlural(segment.rank)) })}
      className="flex flex-col gap-3 sm:flex-row"
    >
      {prev ? <NavLink seg={prev} dir="prev" /> : <span className="flex-1 max-sm:hidden" />}
      {next ? <NavLink seg={next} dir="next" /> : <span className="flex-1 max-sm:hidden" />}
    </nav>
  )
}
