import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import type { ScaleMode } from '../utils/widths'

const STORAGE_KEY = 'historia-tierra:escala'

function readStored(): ScaleMode {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'proportional' ? 'proportional' : 'balanced'
  } catch {
    return 'balanced'
  }
}

interface ScaleModeValue {
  mode: ScaleMode
  setMode: (mode: ScaleMode) => void
}

const ScaleModeContext = createContext<ScaleModeValue>({ mode: 'balanced', setMode: () => {} })

/** Modo de escala de las franjas, guardado en localStorage. Por defecto, equilibrado. */
export function ScaleModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ScaleMode>(readStored)
  const setMode = useCallback((next: ScaleMode) => {
    setModeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Sin localStorage (modo privado estricto): el modo dura solo esta visita.
    }
  }, [])
  return <ScaleModeContext.Provider value={{ mode, setMode }}>{children}</ScaleModeContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useScaleMode(): ScaleModeValue {
  return useContext(ScaleModeContext)
}
