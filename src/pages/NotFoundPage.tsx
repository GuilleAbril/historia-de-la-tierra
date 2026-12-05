import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { t } from '../i18n'

export function NotFoundPage() {
  useDocumentTitle(t('notFound.title'))
  return (
    <div className="mx-auto max-w-xl space-y-4 py-16 text-center">
      <p className="font-serif text-6xl text-accent">404</p>
      <h1 className="text-3xl font-semibold">{t('notFound.title')}</h1>
      <p className="text-muted">{t('notFound.text')}</p>
      <Link
        to="/"
        className="inline-block rounded-full bg-accent px-5 py-2 font-medium text-bg no-underline hover:brightness-110"
      >
        {t('notFound.back')}
      </Link>
    </div>
  )
}
