/**
 * Descarga de Wikimedia Commons las imágenes elegidas en scripts/image-choices.json,
 * las optimiza con sharp (WebP de 480, 960 y 1600 px en public/images/segments/)
 * y guarda su atribución en scripts/image-credits.json. build-data.ts copia esos
 * créditos al campo `image` de cada segmento en timeline.json.
 *
 * Formato de image-choices.json (lo genera image-candidates.html; alt y pie se
 * escriben después a mano, en español):
 *   {
 *     "arcaico": {
 *       "file": "File:Stromatolites Hamlin Pool, Shark Bay.jpg",
 *       "alt": "Estromatolitos redondeados asomando en el agua poco profunda…",
 *       "caption": "Estromatolitos vivos de Shark Bay (Australia)…",
 *       "modified": false            // opcional: true si se recorta o edita
 *     }
 *   }
 *
 * Autor y licencia se vuelven a leer de Commons en el momento de la descarga.
 *
 * Uso: npm run images:build   (ejecuta también npm run data)
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import type { ImageInfo, Segment } from '../src/data/types.ts'
import { COMMONS_API, normalizeLicense, politeFetch, stripHtml } from './image-lib.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CHOICES = join(ROOT, 'scripts', 'image-choices.json')
const CREDITS = join(ROOT, 'scripts', 'image-credits.json')
const TIMELINE = join(ROOT, 'src', 'data', 'timeline.json')
const CACHE_DIR = join(ROOT, 'scripts', '.image-cache')
const OUT_DIR = join(ROOT, 'public', 'images', 'segments')

const SIZES = [480, 960, 1600] // deben coincidir con SIZES de ImageWithCredit.tsx
const QUALITY = 70

interface Choice {
  file: string
  alt?: string
  caption?: string
  modified?: boolean
}

interface FileInfo {
  pageUrl: string
  downloadUrl: string
  author: string
  license: { name: string; url: string }
}

async function fileInfo(title: string): Promise<FileInfo> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    titles: title,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: String(SIZES.at(-1)), // miniatura ≤ 1600 px: no hace falta bajar el original
    iiextmetadatafilter: 'Artist|Credit|LicenseShortName|LicenseUrl',
  })
  const res = await politeFetch(`${COMMONS_API}?${params}`)
  if (!res.ok) throw new Error(`Commons respondió ${res.status} para ${title}`)
  const data = (await res.json()) as {
    query?: {
      pages?: {
        missing?: boolean
        imageinfo?: {
          url: string
          thumburl?: string
          descriptionurl: string
          extmetadata?: Record<string, { value: string } | undefined>
        }[]
      }[]
    }
  }
  const page = data.query?.pages?.[0]
  const info = page?.imageinfo?.[0]
  if (!page || page.missing || !info) throw new Error(`No existe en Commons: ${title}`)
  const meta = info.extmetadata ?? {}
  const license = normalizeLicense(meta.LicenseShortName?.value ?? '', meta.LicenseUrl?.value)
  if (!license) {
    throw new Error(`${title}: licencia no permitida (${meta.LicenseShortName?.value ?? '¿?'})`)
  }
  const author = stripHtml(meta.Artist?.value ?? '') || stripHtml(meta.Credit?.value ?? '')
  if (!author) throw new Error(`${title}: Commons no indica el autor`)
  return {
    pageUrl: info.descriptionurl,
    downloadUrl: (info.thumburl ?? info.url).replace(/\?.*$/, ''),
    author,
    license,
  }
}

async function download(url: string, id: string): Promise<Buffer> {
  mkdirSync(CACHE_DIR, { recursive: true })
  const ext = url.match(/\.(\w+)$/)?.[1] ?? 'img'
  const name = `${id}-${Buffer.from(url).toString('base64url').slice(-24)}.${ext}`
  const cached = join(CACHE_DIR, name)
  if (existsSync(cached)) return readFileSync(cached)
  // Borra descargas anteriores de este segmento (otra elección).
  for (const f of readdirSync(CACHE_DIR)) if (f.startsWith(`${id}-`)) rmSync(join(CACHE_DIR, f))
  const res = await politeFetch(url)
  if (!res.ok) throw new Error(`Descarga fallida (${res.status}): ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  writeFileSync(cached, buf)
  return buf
}

async function optimize(id: string, input: Buffer) {
  mkdirSync(OUT_DIR, { recursive: true })
  for (const w of SIZES) {
    await sharp(input)
      .rotate() // respeta la orientación EXIF
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(join(OUT_DIR, `${id}-${w}.webp`))
  }
}

/** Una imagen no puede repetirse en un segmento y su padre (criterio 4 de 00-formato). */
function checkRepeats(choices: Record<string, Choice>, segments: Segment[]) {
  const byId = new Map(segments.map((s) => [s.id, s]))
  for (const [id, c] of Object.entries(choices)) {
    const parentId = byId.get(id)?.parentId
    if (parentId && choices[parentId]?.file === c.file) {
      throw new Error(`${id} y su padre ${parentId} usan la misma imagen: ${c.file}`)
    }
  }
}

async function main() {
  if (!existsSync(CHOICES)) {
    throw new Error('Falta scripts/image-choices.json. Elige primero en image-candidates.html.')
  }
  const choices = JSON.parse(readFileSync(CHOICES, 'utf8')) as Record<string, Choice>
  const segments = JSON.parse(readFileSync(TIMELINE, 'utf8')) as Segment[]
  const known = new Set(segments.map((s) => s.id))
  for (const id of Object.keys(choices)) {
    if (!known.has(id)) throw new Error(`image-choices.json: segmento desconocido "${id}"`)
  }
  checkRepeats(choices, segments)

  const credits: Record<string, ImageInfo> = {}
  const pending: string[] = []
  for (const [id, choice] of Object.entries(choices)) {
    if (!choice.alt?.trim() || !choice.caption?.trim()) {
      pending.push(id)
      continue
    }
    const info = await fileInfo(choice.file)
    await optimize(id, await download(info.downloadUrl, id))
    credits[id] = {
      file: `/images/segments/${id}`,
      alt: { es: choice.alt.trim() },
      caption: { es: choice.caption.trim() },
      author: info.author,
      license: info.license.name,
      licenseUrl: info.license.url,
      sourceUrl: info.pageUrl,
      modified: choice.modified ?? false,
    }
    console.log(`${id}: ${choice.file} · ${info.author} · ${info.license.name}`)
  }

  // Quita los WebP de segmentos que ya no tienen imagen elegida.
  if (existsSync(OUT_DIR)) {
    for (const f of readdirSync(OUT_DIR)) {
      const id = f.match(/^(.+)-\d+\.webp$/)?.[1]
      if (id && !credits[id]) rmSync(join(OUT_DIR, f))
    }
  }

  writeFileSync(CREDITS, JSON.stringify(credits, null, 2) + '\n', 'utf8')
  console.log(`\nimage-credits.json: ${Object.keys(credits).length} imágenes`)
  if (pending.length) {
    console.warn(`Sin alt o pie (se omiten hasta completarlos): ${pending.join(', ')}`)
  }
}

await main()
