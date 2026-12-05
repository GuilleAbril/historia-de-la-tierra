import { t } from '../i18n'
import { useScaleMode } from '../hooks/useScaleMode'
import type { ScaleMode } from '../utils/widths'

const OPTIONS: { value: ScaleMode; label: string; hint: string }[] = [
  { value: 'balanced', label: t('scale.balanced'), hint: t('scale.balancedHint') },
  { value: 'proportional', label: t('scale.proportional'), hint: t('scale.proportionalHint') },
]

/** Selector de escala de las franjas (equilibrada / proporcional). */
export function ScaleToggle() {
  const { mode, setMode } = useScaleMode()
  return (
    <div role="group" aria-label={t('scale.label')} className="flex items-center gap-2 text-xs">
      <span className="text-muted">{t('scale.label')}:</span>
      <div className="inline-flex rounded-full border border-line bg-surface p-0.5">
        {OPTIONS.map((o) => (
          <button
            key={o.value}
            type="button"
            title={o.hint}
            aria-pressed={mode === o.value}
            onClick={() => setMode(o.value)}
            className={[
              'cursor-pointer rounded-full px-3 py-1 font-medium transition-colors',
              mode === o.value ? 'bg-accent text-bg' : 'text-muted hover:text-text',
            ].join(' ')}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
