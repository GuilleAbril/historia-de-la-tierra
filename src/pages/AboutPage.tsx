import type { ReactNode } from 'react'
import { segments, loc } from '../data/timeline'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { t } from '../i18n'

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="text-accent underline underline-offset-4"
    >
      {children}
    </a>
  )
}

/** Qué es la app, cómo se ha hecho, fuentes y créditos de imágenes. */
export function AboutPage() {
  useDocumentTitle(t('nav.about'))
  const withImage = segments.filter((s) => s.image)

  return (
    <article className="mx-auto max-w-3xl space-y-8 leading-relaxed">
      <header className="space-y-2">
        <h1 className="text-4xl font-semibold">{t('nav.about')}</h1>
        <p className="font-serif text-xl text-accent">{t('app.tagline')}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Qué es</h2>
        <p>
          Una web para explorar la escala de tiempo geológico: los cuatro eones de la historia de la
          Tierra y, dentro de ellos, sus eras, periodos y épocas. Cada bloque mantiene el color
          oficial de la Comisión Internacional de Estratigrafía y cada ficha resume el clima, la
          vida, la geografía y los eventos clave de su tiempo.
        </p>
        <p>
          La escala <strong>equilibrada</strong> da a cada bloque un ancho mínimo para que se pueda
          leer; la <strong>proporcional</strong> muestra la duración real (y deja ver lo estrecho
          que es el Fanerozoico: solo el último 12 % de la historia del planeta).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Cómo se ha hecho</h2>
        <p>
          Es una web estática hecha con React, TypeScript y Vite, sin servidor ni base de datos.
          Todo el contenido está en un único fichero de datos generado a partir de fichas
          editoriales revisadas. Las animaciones respetan la preferencia de movimiento reducido del
          sistema.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Fuentes</h2>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            Comisión Internacional de Estratigrafía (ICS),{' '}
            <em>International Chronostratigraphic Chart</em> v2023/04:{' '}
            <ExtLink href="https://stratigraphy.org/chart">stratigraphy.org/chart</ExtLink>. Cohen,
            K.M., Finney, S.C., Gibbard, P.L. &amp; Fan, J.-X. (2013; actualizada).{' '}
            <em>Episodes</em> 36: 199-204.
          </li>
          <li>
            Gradstein, F.M., Ogg, J.G., Schmitz, M.D. &amp; Ogg, G.M. (eds.) (2020).{' '}
            <em>Geologic Time Scale 2020</em>. Elsevier.
          </li>
          <li>
            University of California Museum of Paleontology,{' '}
            <ExtLink href="https://ucmp.berkeley.edu/exhibits/geologictime.php">
              The Geologic Time Scale
            </ExtLink>
            .
          </li>
          <li>Encyclopaedia Britannica: artículos de cada eón, era, periodo y época.</li>
          <li>
            Smithsonian National Museum of Natural History,{' '}
            <ExtLink href="https://naturalhistory.si.edu/exhibits/david-h-koch-hall-fossils-deep-time">
              Deep Time
            </ExtLink>
            .
          </li>
        </ul>
        <p className="text-sm text-muted">
          Cada ficha enumera además sus fuentes concretas al final.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">Créditos de las imágenes</h2>
        {withImage.length === 0 ? (
          <p className="rounded-xl bg-surface p-4">
            Por ahora cada segmento muestra un degradado de su color oficial. Las imágenes reales,
            con licencia libre (CC0, dominio público, CC BY o CC BY-SA) y su atribución completa, se
            añadirán en una próxima versión y aparecerán listadas aquí.
          </p>
        ) : (
          <ul className="space-y-2 text-sm">
            {withImage.map((s) => (
              <li key={s.id}>
                <strong>{loc(s.name)}</strong>: {s.image!.author},{' '}
                <ExtLink href={s.image!.licenseUrl}>{s.image!.license}</ExtLink>
                {s.image!.modified ? ' (recortada)' : ''} ·{' '}
                <ExtLink href={s.image!.sourceUrl}>fuente</ExtLink>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
