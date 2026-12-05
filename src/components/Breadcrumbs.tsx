import { Link } from 'react-router-dom'
import { getAncestors, getUrl, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { t } from '../i18n'

const Sep = () => (
  <span aria-hidden="true" className="text-muted">
    ›
  </span>
)

/**
 * Migas de pan: Inicio › Fanerozoico › Mesozoico › Jurásico.
 * En móvil se abrevian a "… › Jurásico" (el "…" sube un nivel).
 */
export function Breadcrumbs({ segment }: { segment: Segment }) {
  const ancestors = getAncestors(segment)
  const parentUrl = ancestors.length ? getUrl(ancestors[ancestors.length - 1]) : '/'
  const linkClass = 'rounded text-muted underline-offset-4 hover:text-text hover:underline'

  return (
    <nav aria-label={t('nav.breadcrumbs')} className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <li className="flex items-center gap-2 sm:hidden">
          <Link to={parentUrl} className={linkClass} aria-label={t('nav.up')}>
            …
          </Link>
          <Sep />
        </li>
        <li className="items-center gap-2 max-sm:hidden sm:flex">
          <Link to="/" className={linkClass}>
            {t('nav.home')}
          </Link>
          <Sep />
        </li>
        {ancestors.map((a) => (
          <li key={a.id} className="items-center gap-2 max-sm:hidden sm:flex">
            <Link to={getUrl(a)} className={linkClass}>
              {loc(a.name)}
            </Link>
            <Sep />
          </li>
        ))}
        <li>
          <span aria-current="page" className="font-semibold">
            {loc(segment.name)}
          </span>
        </li>
      </ol>
    </nav>
  )
}
