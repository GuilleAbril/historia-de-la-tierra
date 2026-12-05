/** Primera frase de un texto, para resúmenes de una línea. */
export function firstSentence(text: string): string {
  const m = text.match(/^.+?[.!?](?=\s|$)/)
  return m ? m[0] : text
}
