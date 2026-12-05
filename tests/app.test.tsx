import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from '../src/App'

const spy = { path: '' }
function LocationSpy() {
  const { pathname } = useLocation()
  useEffect(() => {
    spy.path = pathname
  }, [pathname])
  return null
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <LocationSpy />
    </MemoryRouter>,
  )
}

/** Franja de hijos del escenario ("Eones de La Tierra", "Eras de Fanerozoico"...). */
function stageBar(name: RegExp) {
  const stage = screen.getByRole('region', { name: 'Línea del tiempo' })
  return within(stage).getByRole('group', { name })
}

describe('navegación', () => {
  it('la portada muestra los 4 eones', () => {
    renderAt('/')
    const bar = stageBar(/^Eones de La Tierra$/)
    const links = within(bar).getAllByRole('link')
    expect(links).toHaveLength(4)
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/hadico',
      '/arcaico',
      '/proterozoico',
      '/fanerozoico',
    ])
    expect(
      within(bar).getByRole('link', {
        name: /^Fanerozoico, desde hace 538,8 millones de años hasta hoy$/,
      }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Hádico',
      'Arcaico',
      'Proterozoico',
      'Fanerozoico',
    ])
  })

  it('al hacer clic en Fanerozoico se muestran sus 3 eras', async () => {
    const user = userEvent.setup()
    renderAt('/')
    await user.click(within(stageBar(/^Eones/)).getByRole('link', { name: /^Fanerozoico/ }))

    expect(spy.path).toBe('/fanerozoico')
    expect(screen.getByRole('heading', { level: 1, name: 'Fanerozoico' })).toBeInTheDocument()
    const eras = within(stageBar(/^Eras de Fanerozoico$/)).getAllByRole('link')
    expect(eras.map((l) => l.getAttribute('aria-label'))).toEqual([
      'Paleozoico, de 538,8 a 251,902 millones de años',
      'Mesozoico, de 251,902 a 66 millones de años',
      'Cenozoico, desde hace 66 millones de años hasta hoy',
    ])
  })

  it('la ruta de una época muestra sus migas de pan correctas', () => {
    renderAt('/fanerozoico/paleozoico/carbonifero/pensilvanico/pensilvanico-medio')
    const crumbs = screen.getByRole('navigation', { name: 'Migas de pan' })
    const links = within(crumbs)
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-label') !== 'Subir un nivel')
    expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Inicio', '/'],
      ['Fanerozoico', '/fanerozoico'],
      ['Paleozoico', '/fanerozoico/paleozoico'],
      ['Carbonífero', '/fanerozoico/paleozoico/carbonifero'],
      ['Pensilvánico', '/fanerozoico/paleozoico/carbonifero/pensilvanico'],
    ])
    expect(within(crumbs).getByText('Pensilvánico Medio')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('Moscoviense')).toBeInTheDocument()
  })

  it('una época no tiene hijos y lo indica', () => {
    renderAt('/fanerozoico/mesozoico/jurasico/jurasico-superior')
    expect(
      screen.getByText('Este es el nivel más detallado que usamos en la app.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /Siguiente · época\s*Cretácico Inferior/ }),
    ).toHaveAttribute('href', '/fanerozoico/mesozoico/cretacico/cretacico-inferior')
  })

  it('redirige una ruta incompleta a la ruta correcta', () => {
    renderAt('/jurasico')
    expect(spy.path).toBe('/fanerozoico/mesozoico/jurasico')
  })

  it('muestra 404 si el segmento no existe', () => {
    renderAt('/fanerozoico/inventado')
    expect(screen.getByRole('heading', { name: 'No encontramos ese tiempo' })).toBeInTheDocument()
  })

  it('el teclado sube de nivel con Escape y se mueve entre hermanos con las flechas', async () => {
    const user = userEvent.setup()
    renderAt('/fanerozoico/mesozoico/jurasico')
    await user.keyboard('{ArrowRight}')
    expect(spy.path).toBe('/fanerozoico/mesozoico/cretacico')
    await user.keyboard('{Escape}')
    expect(spy.path).toBe('/fanerozoico/mesozoico')
  })

  it('el modo de escala se guarda en localStorage', async () => {
    const user = userEvent.setup()
    renderAt('/')
    const proportional = screen.getByRole('button', { name: 'Proporcional' })
    expect(proportional).toHaveAttribute('aria-pressed', 'false')
    await user.click(proportional)
    expect(proportional).toHaveAttribute('aria-pressed', 'true')
    expect(localStorage.getItem('historia-tierra:escala')).toBe('proportional')
  })
})
