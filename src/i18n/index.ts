import es from './es.json'

export type MessageKey = keyof typeof es

const messages: Record<string, Record<MessageKey, string>> = { es }
const locale = 'es'

/** Texto de interfaz con sustitución de variables: t('stage.children', { name: 'Jurásico' }). */
export function t(key: MessageKey, vars?: Record<string, string | number>): string {
  let text = messages[locale][key] ?? key
  if (vars) {
    for (const [k, v] of Object.entries(vars)) text = text.replaceAll(`{${k}}`, String(v))
  }
  return text
}

/** Primera letra en mayúscula. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
