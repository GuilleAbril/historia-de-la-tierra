/**
 * Busca imágenes candidatas en Wikimedia Commons para cada segmento, con los
 * términos de búsqueda del campo **Imagen** de 04-contenido (vía image-briefs.json).
 *
 * Escribe:
 *  - scripts/image-candidates.json: hasta 5 candidatas con licencia permitida por
 *    segmento (CC0, dominio público, CC BY, CC BY-SA), con autor, licencia y página.
 *  - scripts/image-candidates.html: página local para que una persona elija una
 *    candidata por segmento. La elección se guarda en scripts/image-choices.json.
 *
 * Uso:
 *   npm run images:fetch -- --rank eon          # solo los eones
 *   npm run images:fetch -- hadico arcaico      # segmentos concretos
 *   npm run images:fetch                        # todos
 *   npm run images:fetch -- --missing           # solo los que aún no tienen candidatas
 *
 * Al buscar un subconjunto se conservan las candidatas ya guardadas del resto.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Rank, Segment } from '../src/data/types.ts'
import { COMMONS_API, normalizeLicense, politeFetch, stripHtml } from './image-lib.ts'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const BRIEFS = join(ROOT, 'scripts', 'image-briefs.json')
const TIMELINE = join(ROOT, 'src', 'data', 'timeline.json')
const OUT_JSON = join(ROOT, 'scripts', 'image-candidates.json')
const OUT_HTML = join(ROOT, 'scripts', 'image-candidates.html')
const CHOICES = join(ROOT, 'scripts', 'image-choices.json')

const MAX_CANDIDATES = 5
const PER_TERM = 20 // resultados pedidos por término antes de filtrar
const MIN_WIDTH = 960 // por debajo no hay calidad suficiente para la ficha
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/tiff'])

interface Brief {
  id: string
  idea: string
  searchTerms: string[]
}

export interface Candidate {
  title: string // "File:Nombre.jpg"
  pageUrl: string
  url: string // original
  thumbUrl: string // miniatura de 640 px para la página de elección
  width: number
  height: number
  mime: string
  author: string
  license: string
  licenseUrl: string
  description: string
  searchTerm: string
}

export interface SegmentCandidates {
  id: string
  name: string
  rank: Rank
  idea: string
  searchTerms: string[]
  candidates: Candidate[]
}

interface CandidatesFile {
  generatedAt: string
  segments: SegmentCandidates[]
}

interface ApiPage {
  title: string
  index?: number
  imageinfo?: {
    url: string
    descriptionurl: string
    thumburl?: string
    width: number
    height: number
    mime: string
    extmetadata?: Record<string, { value: string } | undefined>
  }[]
}

async function search(term: string): Promise<Candidate[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    generator: 'search',
    gsrsearch: term,
    gsrnamespace: '6',
    gsrlimit: String(PER_TERM),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '640',
    iiextmetadatafilter:
      'Artist|Credit|LicenseShortName|LicenseUrl|ImageDescription|ObjectName|Restrictions',
    iiextmetadatalanguage: 'en',
  })
  const res = await politeFetch(`${COMMONS_API}?${params}`)
  if (!res.ok) throw new Error(`Commons respondió ${res.status} para "${term}"`)
  const data = (await res.json()) as { query?: { pages?: ApiPage[] } }
  const pages = [...(data.query?.pages ?? [])].sort((a, b) => (a.index ?? 0) - (b.index ?? 0))

  const out: Candidate[] = []
  for (const p of pages) {
    const info = p.imageinfo?.[0]
    if (!info || !ALLOWED_MIME.has(info.mime) || info.width < MIN_WIDTH) continue
    const meta = info.extmetadata ?? {}
    const license = normalizeLicense(meta.LicenseShortName?.value ?? '', meta.LicenseUrl?.value)
    if (!license) continue // licencia no permitida (NC, ND, desconocida…)
    if (meta.Restrictions?.value?.trim()) continue // marcas, personalidad, etc.
    const author = stripHtml(meta.Artist?.value ?? '') || stripHtml(meta.Credit?.value ?? '')
    if (!author) continue // sin autor no se puede atribuir
    out.push({
      title: p.title,
      pageUrl: info.descriptionurl,
      url: info.url.replace(/\?.*$/, ''),
      thumbUrl: (info.thumburl ?? info.url).replace(/\?.*$/, ''),
      width: info.width,
      height: info.height,
      mime: info.mime,
      author,
      license: license.name,
      licenseUrl: license.url,
      description: stripHtml(meta.ImageDescription?.value ?? '').slice(0, 400),
      searchTerm: term,
    })
  }
  return out
}

/** Reparte las plazas entre los términos (por turnos) para que haya variedad. */
function pickCandidates(perTerm: Candidate[][]): Candidate[] {
  const picked: Candidate[] = []
  const seen = new Set<string>()
  for (let i = 0; picked.length < MAX_CANDIDATES; i++) {
    let any = false
    for (const list of perTerm) {
      const c = list[i]
      if (!c) continue
      any = true
      if (seen.has(c.title)) continue
      seen.add(c.title)
      picked.push(c)
      if (picked.length === MAX_CANDIDATES) break
    }
    if (!any) break
  }
  return picked
}

function parseArgs(argv: string[]) {
  const rankIdx = argv.indexOf('--rank')
  const rank = rankIdx >= 0 ? (argv[rankIdx + 1] as Rank) : undefined
  const ids = argv.filter((a, i) => !a.startsWith('--') && argv[i - 1] !== '--rank')
  return { rank, ids, missing: argv.includes('--missing') }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

function renderHtml(file: CandidatesFile, choices: Record<string, { file?: string }>) {
  const sections = file.segments
    .map((seg) => {
      const chosen = choices[seg.id]?.file
      const cards = seg.candidates
        .map(
          (c) => `
        <label class="card">
          <input type="radio" name="${esc(seg.id)}" value="${esc(c.title)}"${chosen === c.title ? ' checked' : ''}>
          <img src="${esc(c.thumbUrl)}" alt="" loading="lazy">
          <span class="meta">
            <a href="${esc(c.pageUrl)}" target="_blank" rel="noopener">${esc(c.title.replace(/^File:/, ''))}</a>
            <span>${esc(c.author)} · <a href="${esc(c.licenseUrl)}" target="_blank" rel="noopener">${esc(c.license)}</a></span>
            <span>${c.width}×${c.height} px · búsqueda: «${esc(c.searchTerm)}»</span>
            ${c.description ? `<span class="desc">${esc(c.description)}</span>` : ''}
          </span>
        </label>`,
        )
        .join('')
      return `
    <section>
      <h2>${esc(seg.name)} <small>${esc(seg.rank)} · ${esc(seg.id)}</small></h2>
      <p class="idea">Idea: ${esc(seg.idea)}<br>Búsqueda: ${seg.searchTerms.map((t) => `<code>${esc(t)}</code>`).join(', ')}</p>
      <div class="grid">${cards || '<p>Sin candidatas con licencia permitida. Prueba otros términos.</p>'}
        <label class="card none">
          <input type="radio" name="${esc(seg.id)}" value=""${chosen ? '' : ' checked'}>
          <span class="meta">Ninguna (mantener el degradado)</span>
        </label>
      </div>
    </section>`
    })
    .join('\n')

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Candidatas de imagen · Historia de la Tierra</title>
<style>
  body { font: 15px/1.45 system-ui, sans-serif; margin: 0 auto; max-width: 1400px; padding: 1.5rem; background: #111317; color: #e8e6e1; }
  a { color: #e3b673; }
  h1 { margin-top: 0; }
  h2 small { font-weight: normal; color: #9a978f; font-size: .7em; }
  .idea { color: #b9b6ae; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }
  .card { display: flex; flex-direction: column; gap: .5rem; background: #1b1e24; border: 2px solid transparent; border-radius: 12px; padding: .6rem; cursor: pointer; }
  .card:has(input:checked) { border-color: #e3b673; }
  .card input { align-self: flex-start; }
  .card img { width: 100%; aspect-ratio: 16/9; object-fit: cover; border-radius: 8px; background: #000; }
  .card.none { justify-content: center; min-height: 6rem; }
  .meta { display: flex; flex-direction: column; gap: .2rem; font-size: .85em; word-break: break-word; }
  .desc { color: #9a978f; }
  footer { position: sticky; bottom: 0; background: #111317; padding: 1rem 0; border-top: 1px solid #333; margin-top: 2rem; }
  textarea { width: 100%; height: 9rem; font: 12px ui-monospace, monospace; background: #0b0c0f; color: #e8e6e1; }
  button { font: inherit; padding: .4rem .9rem; margin-right: .5rem; }
</style>
</head>
<body>
<h1>Candidatas de imagen</h1>
<p>Elige una imagen por segmento (o «Ninguna»). Al terminar, pulsa <strong>Descargar</strong> y guarda el fichero como
<code>scripts/image-choices.json</code>, o copia el JSON. Después: <code>npm run images:build</code>.</p>
<p>Solo se muestran ficheros con licencia CC0, dominio público, CC BY o CC BY-SA, autor identificado y al menos ${MIN_WIDTH} px de ancho. Revisa la página de cada fichero antes de elegir.</p>
${sections}
<footer>
  <textarea id="out" readonly></textarea>
  <button id="copy" type="button">Copiar</button>
  <button id="download" type="button">Descargar image-choices.json</button>
</footer>
<script>
  // Se conservan los textos alt/pie ya escritos para las elecciones que no cambian.
  const previous = ${JSON.stringify(choices).replace(/</g, '\\u003c')};
  const out = document.getElementById('out');
  function current() {
    const result = { ...previous };
    for (const section of document.querySelectorAll('section')) {
      const checked = section.querySelector('input:checked');
      if (!checked) continue;
      const id = checked.name;
      if (!checked.value) { delete result[id]; continue; }
      const prev = previous[id];
      result[id] = prev && prev.file === checked.value ? prev : { file: checked.value };
    }
    return result;
  }
  function update() { out.value = JSON.stringify(current(), null, 2) + '\\n'; }
  document.addEventListener('change', update);
  document.getElementById('copy').onclick = () => navigator.clipboard.writeText(out.value);
  document.getElementById('download').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out.value], { type: 'application/json' }));
    a.download = 'image-choices.json';
    a.click();
  };
  update();
</script>
</body>
</html>
`
}

async function main() {
  const { rank, ids, missing } = parseArgs(process.argv.slice(2))
  const briefs = JSON.parse(readFileSync(BRIEFS, 'utf8')) as Brief[]
  const segments = JSON.parse(readFileSync(TIMELINE, 'utf8')) as Segment[]
  const byId = new Map(segments.map((s) => [s.id, s]))

  const previous: CandidatesFile = existsSync(OUT_JSON)
    ? JSON.parse(readFileSync(OUT_JSON, 'utf8'))
    : { generatedAt: '', segments: [] }
  const results = new Map(previous.segments.map((s) => [s.id, s]))

  for (const id of ids) if (!byId.has(id)) throw new Error(`Segmento desconocido: ${id}`)
  const selected = briefs.filter(
    (b) =>
      (!rank || byId.get(b.id)?.rank === rank) &&
      (ids.length === 0 || ids.includes(b.id)) &&
      (!missing || !results.has(b.id)),
  )
  if (selected.length === 0) {
    console.log('Ningún segmento pendiente con ese filtro.')
    return
  }

  // Se guarda tras cada segmento: si algo falla, no se pierde lo ya buscado.
  const order = new Map(briefs.map((b, i) => [b.id, i]))
  const choices = existsSync(CHOICES) ? JSON.parse(readFileSync(CHOICES, 'utf8')) : {}
  const save = () => {
    const file: CandidatesFile = {
      generatedAt: new Date().toISOString(),
      segments: [...results.values()].sort((a, b) => order.get(a.id)! - order.get(b.id)!),
    }
    writeFileSync(OUT_JSON, JSON.stringify(file, null, 2) + '\n', 'utf8')
    writeFileSync(OUT_HTML, renderHtml(file, choices), 'utf8')
  }

  for (const brief of selected) {
    const seg = byId.get(brief.id)!
    const perTerm: Candidate[][] = []
    for (const term of brief.searchTerms) {
      perTerm.push(await search(term))
      await new Promise((r) => setTimeout(r, 1000)) // cortesía con la API
    }
    const candidates = pickCandidates(perTerm)
    results.set(brief.id, {
      id: brief.id,
      name: seg.name.es,
      rank: seg.rank,
      idea: brief.idea,
      searchTerms: brief.searchTerms,
      candidates,
    })
    console.log(`${seg.name.es}: ${candidates.length} candidatas`)
    save()
  }
  console.log(`\nAbre scripts/image-candidates.html, elige y guarda scripts/image-choices.json.`)
}

await main()
