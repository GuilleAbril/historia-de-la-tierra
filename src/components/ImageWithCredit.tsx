import type { ReactNode } from 'react'
import { loc } from '../data/timeline'
import type { Segment } from '../data/types'
import { t } from '../i18n'
import { shade } from '../utils/color'
import { RichText } from './RichText'

const SIZES = [480, 960, 1600] // deben coincidir con SIZES de scripts/build-images.ts

/** `file` empieza por "/"; se antepone la base de Vite para cuando se despliegue en subruta. */
const withBase = (file: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + file

interface Props {
  segment: Segment
  /** `hero`: ficha (ancho completo, con atribución); `card`: tarjeta 16:9. */
  variant: 'hero' | 'card'
  /** Contenido superpuesto (p. ej. el título de la ficha). */
  children?: ReactNode
  className?: string
}

/**
 * Imagen responsive con su atribución. Si el segmento aún no tiene imagen elegida,
 * muestra un degradado del color oficial del segmento con textura de estratos.
 */
export function ImageWithCredit({ segment, variant, children, className = '' }: Props) {
  const img = segment.image
  const src = img ? withBase(img.file) : ''
  const hero = variant === 'hero'
  const frame = [
    'relative w-full overflow-hidden',
    hero ? 'aspect-[16/9] max-h-[32rem] rounded-2xl sm:aspect-[21/9]' : 'aspect-video',
    className,
  ].join(' ')

  const visual = img ? (
    <img
      src={`${src}-960.webp`}
      srcSet={SIZES.map((w) => `${src}-${w}.webp ${w}w`).join(', ')}
      sizes={
        hero
          ? '(min-width: 1280px) 1200px, 100vw'
          : '(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw'
      }
      alt={loc(img.alt)}
      loading={hero ? 'eager' : 'lazy'}
      decoding="async"
      className="absolute inset-0 size-full object-cover"
    />
  ) : (
    <div
      aria-hidden="true"
      className="absolute inset-0"
      style={{
        backgroundColor: segment.color,
        backgroundImage: `linear-gradient(160deg, ${segment.color} 0%, ${shade(segment.color, 0.35)} 55%, ${shade(segment.color, 0.7)} 100%)`,
      }}
    >
      <div className="strata absolute inset-0" />
    </div>
  )

  if (!hero) return <div className={frame}>{visual}</div>

  return (
    <figure>
      <div className={frame}>
        {visual}
        {children && (
          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/35 to-transparent p-4 text-white sm:p-8">
            {children}
          </div>
        )}
      </div>
      <figcaption className="mt-2 text-xs text-muted">
        {img ? (
          <>
            <RichText text={loc(img.caption)} />{' '}
            <span>
              {t('image.credit')}:{' '}
              <a
                href={img.sourceUrl}
                className="underline hover:text-text"
                rel="noopener"
                target="_blank"
              >
                {img.author}
              </a>
              ,{' '}
              <a
                href={img.licenseUrl}
                className="underline hover:text-text"
                rel="noopener license"
                target="_blank"
              >
                {img.license}
              </a>
              {img.modified ? ` (${t('image.modified')})` : ''}
              {img.sourceUrl.includes('wikimedia.org')
                ? `, ${t('image.via')} Wikimedia Commons`
                : ''}
            </span>
          </>
        ) : (
          t('image.placeholder')
        )}
      </figcaption>
    </figure>
  )
}
