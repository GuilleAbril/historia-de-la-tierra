/** Utilidades compartidas por fetch-images.ts y build-images.ts. */

export const COMMONS_API = 'https://commons.wikimedia.org/w/api.php'

// User-Agent genérico y descriptivo, como pide la política de Wikimedia.
export const USER_AGENT =
  'historia-tierra-image-fetcher/0.1 (educational geologic timeline; static site build script)'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * fetch con User-Agent y reintentos: ante 429 (demasiadas peticiones) o 5xx espera
 * lo que indique Retry-After (o 5, 10, 20… s) y lo vuelve a intentar.
 */
export async function politeFetch(url: string, retries = 6): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
    if ((res.status !== 429 && res.status < 500) || attempt >= retries) return res
    const retryAfter = Number(res.headers.get('retry-after'))
    const wait = (retryAfter > 0 ? retryAfter : 5 * 2 ** attempt) * 1000
    console.warn(`  Commons respondió ${res.status}; reintento en ${wait / 1000} s`)
    await sleep(wait)
  }
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

/** Convierte el HTML de extmetadata (p. ej. Artist) en texto plano. */
export function stripHtml(html: string): string {
  return html
    .replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, '') // CSS de plantillas de Commons
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, code: string) => {
      if (code.startsWith('#x') || code.startsWith('#X'))
        return String.fromCodePoint(parseInt(code.slice(2), 16))
      if (code.startsWith('#')) return String.fromCodePoint(Number(code.slice(1)))
      return ENTITIES[code.toLowerCase()] ?? m
    })
    .replace(/\s+/g, ' ')
    .trim()
}

export interface License {
  name: string // "CC BY-SA 4.0", "CC BY 3.0 DE", "CC0", "Dominio público"
  url: string
}

/**
 * Normaliza el LicenseShortName de Commons. Devuelve null si la licencia no está
 * permitida (NC, ND, GFDL sola, desconocida…). Permitidas: CC0, dominio público,
 * CC BY y CC BY-SA de cualquier versión (incluidas las adaptadas a un país).
 */
export function normalizeLicense(shortName: string, url?: string): License | null {
  const s = shortName.trim()
  if (!s || /\b(NC|ND)\b/i.test(s)) return null
  const licenseUrl = url
    ?.trim()
    .replace(/^\/\//, 'https://')
    .replace(/^http:/, 'https:')

  if (/^CC0\b/i.test(s)) {
    return { name: 'CC0', url: licenseUrl || 'https://creativecommons.org/publicdomain/zero/1.0/' }
  }
  if (/^(public domain|PD)\b/i.test(s)) {
    return {
      name: 'Dominio público',
      url:
        licenseUrl ||
        'https://commons.wikimedia.org/wiki/Commons:Licensing#Material_in_the_public_domain',
    }
  }
  const cc = s.match(/^CC[ -]BY(-SA)?(?:[ -](\d\.\d))?(?:[ ,-]+([a-z]{2,3})\b)?/i)
  if (cc) {
    const [, sa, version, jurisdiction] = cc
    const name = ['CC BY' + (sa ? '-SA' : ''), version, jurisdiction?.toUpperCase()]
      .filter(Boolean)
      .join(' ')
    const fallback = `https://creativecommons.org/licenses/${sa ? 'by-sa' : 'by'}/${version ?? '4.0'}/`
    return { name, url: licenseUrl || fallback }
  }
  return null
}
