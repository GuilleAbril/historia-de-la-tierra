import type { ReactNode } from 'react'
import { durationMa, EARTH_AGE_MA, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { t } from '../i18n'
import { formatDuration, formatNumber, formatPercent, formatRange, rankName } from '../utils/format'
import { ImageWithCredit } from './ImageWithCredit'
import { RichText } from './RichText'

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl bg-surface p-5">
      <h3 className="mb-2 text-lg font-semibold text-accent">{title}</h3>
      <div className="leading-relaxed">{children}</div>
    </section>
  )
}

function EventList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="relative pl-4">
          <span
            aria-hidden="true"
            className="absolute top-[0.6em] left-0 size-1.5 rounded-full bg-accent"
          />
          <RichText text={item} />
        </li>
      ))}
    </ul>
  )
}

/** Ficha completa de un segmento: imagen, cabecera, resumen y apartados. */
export function SegmentDetail({ segment }: { segment: Segment }) {
  const name = loc(segment.name)
  const climate = loc(segment.climate)
  const life = loc(segment.life)
  const geography = loc(segment.geography)
  const keyEvents = loc(segment.keyEvents)
  const stages = loc(segment.stages)
  const hasApprox = segment.approximate || segment.endApproximate
  const start =
    formatNumber(segment.startMa) +
    (segment.uncertaintyMa !== undefined ? ` ± ${formatNumber(segment.uncertaintyMa)}` : '') +
    ' Ma'

  return (
    <article aria-labelledby="segment-title" className="space-y-6">
      <ImageWithCredit segment={segment} variant="hero">
        <p className="text-sm font-medium tracking-widest uppercase opacity-90">
          {rankName(segment.rank)}
        </p>
        <h1 id="segment-title" className="text-4xl font-semibold sm:text-6xl">
          {name}
        </h1>
        <p className="tabular mt-1 text-base sm:text-lg">{formatRange(segment)}</p>
      </ImageWithCredit>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [t('detail.level'), rankName(segment.rank)],
          [t('detail.start'), (segment.approximate ? '≈' : '') + start],
          [t('detail.duration'), formatDuration(durationMa(segment))],
          [t('detail.share'), formatPercent(durationMa(segment) / EARTH_AGE_MA)],
        ].map(([k, v]) => (
          <div key={k} className="rounded-xl border border-line px-4 py-3">
            <dt className="text-xs text-muted">{k}</dt>
            <dd className="tabular mt-0.5 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
      {hasApprox && <p className="-mt-3 text-xs text-muted">{t('detail.approximate')}</p>}

      <p className="max-w-3xl font-serif text-xl leading-relaxed sm:text-2xl">
        <RichText text={loc(segment.summary)} />
      </p>

      {(climate || geography || life || keyEvents) && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-4">
            {climate && (
              <Section title={t('detail.climate')}>
                <RichText text={climate} />
              </Section>
            )}
            {geography && (
              <Section title={t('detail.geography')}>
                <RichText text={geography} />
              </Section>
            )}
          </div>
          <div className="space-y-4">
            {life && (
              <Section title={t('detail.life')}>
                <RichText text={life} />
              </Section>
            )}
            {keyEvents && keyEvents.length > 0 && (
              <Section title={t('detail.keyEvents')}>
                <EventList items={keyEvents} />
              </Section>
            )}
          </div>
        </div>
      )}

      {stages && (
        <Section title={t('detail.stages')}>
          <p className="mb-3 text-sm text-muted">{t('detail.stagesHint')}</p>
          {stages.length > 0 ? (
            <ol className="flex flex-wrap gap-2">
              {stages.map((s) => (
                <li
                  key={s}
                  className="rounded-full border px-3 py-1 text-sm"
                  style={{ borderColor: segment.color }}
                >
                  {s}
                </li>
              ))}
            </ol>
          ) : (
            <p>{t('detail.noStages')}</p>
          )}
        </Section>
      )}

      <section>
        <h3 className="mb-2 text-base font-semibold">{t('detail.sources')}</h3>
        <ul className="space-y-1 text-sm text-muted">
          {segment.sources.map((s) => (
            <li key={s.url ?? s.title}>
              {s.url ? (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener"
                  className="underline decoration-line underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  <RichText text={s.title} />
                </a>
              ) : (
                <RichText text={s.title} />
              )}
            </li>
          ))}
        </ul>
      </section>
    </article>
  )
}
