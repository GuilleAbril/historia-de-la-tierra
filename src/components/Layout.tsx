import { useLayoutEffect } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { t } from '../i18n'

/** Cabecera, contenido y pie comunes a todas las páginas. */
export function Layout() {
  const { pathname } = useLocation()

  // Cada vista empieza arriba (antes de que Framer Motion mida el zoom).
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#contenido"
        className="sr-only z-50 rounded bg-accent px-3 py-2 text-bg focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t('nav.skip')}
      </a>
      <header className="border-b border-line/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="group flex items-center gap-2.5 no-underline">
            <span aria-hidden="true" className="flex h-6 w-7 flex-col overflow-hidden rounded-sm">
              <span className="flex-1 bg-[#AE027E]" />
              <span className="flex-1 bg-[#F0047F]" />
              <span className="flex-1 bg-[#F73563]" />
              <span className="flex-1 bg-[#9AD9DD]" />
            </span>
            <span className="font-serif text-lg font-semibold group-hover:text-accent">
              {t('app.title')}
            </span>
          </Link>
          <nav>
            <NavLink
              to="/acerca-de"
              className={({ isActive }) =>
                `text-sm underline-offset-4 hover:text-accent hover:underline ${isActive ? 'text-accent' : 'text-muted'}`
              }
            >
              {t('nav.about')}
            </NavLink>
          </nav>
        </div>
      </header>

      <main id="contenido" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      <footer className="border-t border-line/70">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs text-muted sm:px-6">
          {t('footer.ics')}{' '}
          <a
            href="https://stratigraphy.org/chart"
            className="underline hover:text-text"
            rel="noopener"
            target="_blank"
          >
            stratigraphy.org/chart
          </a>
        </div>
      </footer>
    </div>
  )
}
