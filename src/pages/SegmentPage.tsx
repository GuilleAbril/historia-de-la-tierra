import { Navigate, useParams } from 'react-router-dom'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { PrevNextNav } from '../components/PrevNextNav'
import { ScaleIndicator } from '../components/ScaleIndicator'
import { SegmentCard } from '../components/SegmentCard'
import { SegmentDetail } from '../components/SegmentDetail'
import { TimelineStage } from '../components/TimelineStage'
import { findByPath, getChildren, getUrl, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useKeyboardNav } from '../hooks/useKeyboardNav'
import { t } from '../i18n'
import { rankPlural } from '../utils/format'
import { NotFoundPage } from './NotFoundPage'

/**
 * Vista de un segmento. Lee la ruta completa (/fanerozoico/mesozoico/jurasico),
 * busca el segmento por el último slug y comprueba que la ruta coincide con sus
 * antepasados; si no coincide, redirige a la ruta correcta.
 */
export function SegmentPage() {
  const params = useParams()
  const slugs = (params['*'] ?? '').split('/').filter(Boolean)
  const found = findByPath(slugs)

  if (!found) return <NotFoundPage />
  if (!found.exact) return <Navigate to={getUrl(found.segment)} replace />
  return <SegmentView segment={found.segment} />
}

function SegmentView({ segment }: { segment: Segment }) {
  useDocumentTitle(loc(segment.name))
  useKeyboardNav(segment)
  const children = getChildren(segment.id)

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="space-y-3">
        <Breadcrumbs segment={segment} />
        <ScaleIndicator segment={segment} />
      </div>

      <TimelineStage segment={segment} />

      <SegmentDetail key={segment.id} segment={segment} />

      {children.length > 0 && (
        <section aria-labelledby="contiene" className="space-y-4">
          <h2 id="contiene" className="text-2xl font-semibold">
            {t('detail.contains')}{' '}
            <span className="text-base font-normal text-muted">
              ·{' '}
              {t('detail.containsCount', {
                count: children.length,
                children: rankPlural(children[0].rank),
              })}
            </span>
          </h2>
          <ul key={segment.id} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {children.map((c, i) => (
              <SegmentCard key={c.id} segment={c} index={i} />
            ))}
          </ul>
        </section>
      )}

      <PrevNextNav segment={segment} />
    </div>
  )
}
