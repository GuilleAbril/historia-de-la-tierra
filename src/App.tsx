import { MotionConfig } from 'framer-motion'
import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { ScaleModeProvider } from './hooks/useScaleMode'
import { AboutPage } from './pages/AboutPage'
import { HomePage } from './pages/HomePage'
import { SegmentPage } from './pages/SegmentPage'

/**
 * Rutas (ver 02-arquitectura.md). El router lo pone main.tsx (BrowserRouter) o
 * los tests (MemoryRouter).
 *
 * `reducedMotion="user"`: con prefers-reduced-motion, Framer Motion desactiva
 * zoom y desplazamientos y deja solo los fundidos de opacidad.
 */
export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScaleModeProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="acerca-de" element={<AboutPage />} />
            <Route path="*" element={<SegmentPage />} />
          </Route>
        </Routes>
      </ScaleModeProvider>
    </MotionConfig>
  )
}
