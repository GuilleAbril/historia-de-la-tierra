import { useEffect } from 'react'
import { t } from '../i18n'

/** Cambia el título de la pestaña: "Jurásico · Historia de la Tierra". */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${t('app.title')}` : t('app.fullTitle')
  }, [title])
}
