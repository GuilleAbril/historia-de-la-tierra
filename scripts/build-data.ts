/**
 * Genera src/data/timeline.json a partir de los ficheros de contenido editorial
 * (docs/plan-app-geologica/04-contenido/*.md).
 *
 * También escribe scripts/image-briefs.json con la idea de imagen y los términos
 * de búsqueda en Wikimedia Commons de cada segmento (se usarán en la fase 4).
 *
 * Uso: npm run data
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { ImageInfo, Rank, Segment, Source } from '../src/data/types.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT_DIR = join(ROOT, 'docs', 'plan-app-geologica', '04-contenido')
const OUT_TIMELINE = join(ROOT, 'src', 'data', 'timeline.json')
const OUT_BRIEFS = join(ROOT, 'scripts', 'image-briefs.json')
// Atribución de las imágenes elegidas (la escribe build-images.ts).
const IMAGE_CREDITS = join(ROOT, 'scripts', 'image-credits.json')

const RANKS: Rank[] = ['eon', 'era', 'period', 'subperiod', 'epoch']

interface Draft {
  file: string
  name: string
  fields: Map<string, string>
  sources: Source[]
  sourcesNote?: string // p. ej. "las del Carbonífero."
}

interface ImageBrief {
  id: string
  idea: string
  searchTerms: string[]
}

/** Divide por ";" ignorando los que están dentro de paréntesis. */
function splitList(text: string): string[] {
  const items: string[] = []
  let depth = 0
  let current = ''
  for (const ch of text) {
    if (ch === '(') depth++
    if (ch === ')') depth = Math.max(0, depth - 1)
    if (ch === ';' && depth === 0) {
      items.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  items.push(current)
  return items
    .map((s) => s.trim().replace(/\.$/, '').trim())
    .filter(Boolean)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
}

function parseSource(line: string): Source {
  const m = line.match(/^(.*?):?\s*<(https?:\/\/[^>]+)>\s*$/)
  if (m) return { title: m[1].trim(), url: m[2].trim() }
  return { title: line.trim() }
}

function parseFiles(): Draft[] {
  const files = readdirSync(CONTENT_DIR)
    .filter((f) => /^0[1-9].*\.md$/.test(f))
    .sort()
  const drafts: Draft[] = []

  for (const file of files) {
    const lines = readFileSync(join(CONTENT_DIR, file), 'utf8').split(/\r?\n/)
    let current: Draft | null = null
    let inSources = false

    for (const raw of lines) {
      const line = raw.trimEnd()
      const heading = line.match(/^###\s+(.+)$/)
      if (heading) {
        current = { file, name: heading[1].trim(), fields: new Map(), sources: [] }
        drafts.push(current)
        inSources = false
        continue
      }
      if (!current) continue
      if (/^#{1,2}\s/.test(line) || line.startsWith('---') || line.startsWith('>')) {
        current = null
        continue
      }

      const sub = line.match(/^\s{2,}-\s+(.+)$/)
      if (sub && inSources) {
        current.sources.push(parseSource(sub[1]))
        continue
      }

      const field = line.match(/^-\s+\*\*(.+?):\*\*\s*(.*)$/)
      if (field) {
        const [, key, value] = field
        inSources = key === 'Fuentes'
        if (inSources) {
          if (value) current.sourcesNote = value
        } else {
          current.fields.set(key, value.trim())
        }
        continue
      }

      const meta = line.match(/^-\s+(id:.*|startMa:.*)$/)
      if (meta) {
        current.fields.set(meta[1].startsWith('id:') ? '_id' : '_ages', meta[1])
        inSources = false
      }
    }
  }
  return drafts
}

function parseAge(text: string, key: 'startMa' | 'endMa') {
  const m = text.match(new RegExp(`${key}:\\s*([\\d.]+)(?:\\s*\\(([^)]+)\\))?`))
  if (!m) throw new Error(`No se encuentra ${key} en "${text}"`)
  const value = Number(m[1])
  const note = m[2]?.trim()
  return {
    value,
    approximate: note === '~',
    uncertainty: note?.startsWith('±') ? Number(note.slice(1).replace(',', '.')) : undefined,
  }
}

function build() {
  const drafts = parseFiles()
  const segments: Segment[] = []
  const briefs: ImageBrief[] = []
  const credits: Record<string, ImageInfo> = existsSync(IMAGE_CREDITS)
    ? JSON.parse(readFileSync(IMAGE_CREDITS, 'utf8'))
    : {}
  const pendingSourceInheritance = new Set<string>()
  const ownSourcesEpochs = new Set<string>()

  for (const d of drafts) {
    const idLine = d.fields.get('_id')
    const ageLine = d.fields.get('_ages')
    if (!idLine || !ageLine) throw new Error(`Ficha incompleta: ${d.name} (${d.file})`)

    const id = idLine.match(/id:\s*`([^`]+)`/)?.[1]
    const rank = idLine.match(/rank:\s*(\w+)/)?.[1] as Rank | undefined
    const parentMatch = idLine.match(/parent:\s*(?:`([^`]+)`|—|-)/)
    const order = Number(idLine.match(/order:\s*(\d+)/)?.[1])
    const color = ageLine.match(/color:\s*`(#[0-9A-Fa-f]{6})`/)?.[1]
    if (!id || !rank || !RANKS.includes(rank) || !parentMatch || Number.isNaN(order) || !color) {
      throw new Error(`Metadatos no válidos en ${d.name} (${d.file}): ${idLine} / ${ageLine}`)
    }

    const start = parseAge(ageLine, 'startMa')
    const end = parseAge(ageLine, 'endMa')
    const get = (k: string) => d.fields.get(k)
    const loc = (k: string) => (get(k) ? { es: get(k)! } : undefined)

    const summary = get('Resumen')
    if (!summary) throw new Error(`Falta el resumen de ${d.name}`)

    const seg: Segment = {
      id,
      slug: id,
      rank,
      parentId: parentMatch[1] ?? null,
      order,
      name: { es: d.name },
      startMa: start.value,
      endMa: end.value,
      ...(start.uncertainty !== undefined ? { uncertaintyMa: start.uncertainty } : {}),
      ...(start.approximate ? { approximate: true } : {}),
      ...(end.approximate ? { endApproximate: true } : {}),
      color: color.toUpperCase(),
      image: credits[id],
      summary: { es: summary },
      climate: loc('Clima'),
      life: loc('Vida'),
      geography: loc('Geografía'),
      keyEvents: get('Eventos clave') ? { es: splitList(get('Eventos clave')!) } : undefined,
      stages:
        get('Pisos/edades') !== undefined
          ? { es: /^sin pisos/i.test(get('Pisos/edades')!) ? [] : splitList(get('Pisos/edades')!) }
          : undefined,
      sources: d.sources,
    }
    // Quitar claves undefined para que el JSON quede limpio.
    for (const k of Object.keys(seg) as (keyof Segment)[]) {
      if (seg[k] === undefined) delete seg[k]
    }

    if (d.sources.length === 0 || d.sourcesNote) pendingSourceInheritance.add(id)
    else if (rank === 'epoch') ownSourcesEpochs.add(id)

    const img = get('Imagen')
    if (img) {
      const [idea, search = ''] = img.split(/\s*·\s*búsqueda en Commons:\s*/)
      briefs.push({
        id,
        idea: idea.trim(),
        searchTerms: [...search.matchAll(/`([^`]+)`/g)].map((m) => m[1]),
      })
    }
    segments.push(seg)
  }

  // Herencia de fuentes: una ficha sin fuentes propias usa las de su padre.
  // Una época con fuentes propias las combina con las de su periodo.
  const byId = new Map(segments.map((s) => [s.id, s]))
  const resolved = new Set<string>()
  const resolve = (s: Segment): Source[] => {
    if (resolved.has(s.id)) return s.sources
    const parent = s.parentId ? byId.get(s.parentId) : undefined
    if (pendingSourceInheritance.has(s.id)) {
      if (!parent) throw new Error(`${s.id} no tiene fuentes ni padre del que heredarlas`)
      s.sources = [...resolve(parent)]
    } else if (ownSourcesEpochs.has(s.id) && parent) {
      const seen = new Set(s.sources.map((x) => x.url ?? x.title))
      s.sources = [...s.sources, ...resolve(parent).filter((x) => !seen.has(x.url ?? x.title))]
    }
    resolved.add(s.id)
    return s.sources
  }
  segments.forEach(resolve)

  writeFileSync(OUT_TIMELINE, JSON.stringify(segments, null, 2) + '\n', 'utf8')
  writeFileSync(OUT_BRIEFS, JSON.stringify(briefs, null, 2) + '\n', 'utf8')

  const count = (r: Rank) => segments.filter((s) => s.rank === r).length
  console.log(
    `timeline.json: ${segments.length} segmentos ` +
      `(${count('eon')} eones, ${count('era')} eras, ${count('period')} periodos, ` +
      `${count('subperiod')} subperiodos, ${count('epoch')} épocas)`,
  )
  console.log(`image-briefs.json: ${briefs.length} fichas de imagen`)
  console.log(`imágenes: ${segments.filter((s) => s.image).length} de ${segments.length}`)
}

build()
