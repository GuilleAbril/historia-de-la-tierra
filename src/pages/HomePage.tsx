import { SegmentCard } from '../components/SegmentCard'
import { TimelineStage } from '../components/TimelineStage'
import { getRoots } from '../data/timeline'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useKeyboardNav } from '../hooks/useKeyboardNav'
import { t } from '../i18n'

/** Portada: los cuatro eones. */
export function HomePage() {
  useDocumentTitle()
  useKeyboardNav(null)
  const eons = getRoots()

  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-3 pt-2 sm:pt-6">
        <h1 className="text-4xl leading-[1.05] font-semibold sm:text-6xl">{t('app.fullTitle')}</h1>
        <p className="font-serif text-xl text-accent sm:text-2xl">{t('app.tagline')}</p>
        <p className="leading-relaxed text-muted">{t('app.intro')}</p>
      </header>

      <TimelineStage segment={null} />

      <section aria-labelledby="eones" className="space-y-4">
        <h2 id="eones" className="text-2xl font-semibold">
          {t('home.eons')}
        </h2>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {eons.map((e, i) => (
            <SegmentCard key={e.id} segment={e} index={i} />
          ))}
        </ul>
      </section>
    </div>
  )
}
