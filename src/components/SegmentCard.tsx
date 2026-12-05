import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { getUrl, loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { formatRange, rankName } from '../utils/format'
import { ImageWithCredit } from './ImageWithCredit'
import { firstSentence } from '../utils/text'
import { RichText } from './RichText'

/** Tarjeta con imagen 16:9, franja de color, nombre, rango y resumen de una línea. */
export function SegmentCard({ segment, index = 0 }: { segment: Segment; index?: number }) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 + index * 0.04 }}
      className="list-none"
    >
      <Link
        to={getUrl(segment)}
        className="group flex h-full flex-col overflow-hidden rounded-xl border-t-[6px] bg-surface no-underline shadow-md shadow-black/30 transition hover:-translate-y-0.5 hover:bg-surface-2 hover:shadow-lg"
        style={{ borderTopColor: segment.color }}
      >
        <ImageWithCredit segment={segment} variant="card" />
        <div className="flex flex-1 flex-col gap-1 p-4">
          <span className="text-xs font-medium tracking-wide text-muted uppercase">
            {rankName(segment.rank)}
          </span>
          <h3 className="text-xl font-semibold group-hover:text-accent">{loc(segment.name)}</h3>
          <span className="tabular text-sm text-muted">{formatRange(segment)}</span>
          <p className="mt-1 text-sm leading-relaxed">
            <RichText text={firstSentence(loc(segment.summary))} />
          </p>
        </div>
      </Link>
    </motion.li>
  )
}
