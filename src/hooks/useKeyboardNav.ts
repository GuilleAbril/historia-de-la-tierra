import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getChildren, getParent, getSiblings, getUrl } from '../data/timeline'
import type { Segment } from '../data/types'

function isTyping(el: Element | null): boolean {
  if (!el) return false
  const tag = el.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    (el as HTMLElement).isContentEditable
  )
}

/**
 * Navegación con teclado:
 *  - ← →: si el foco está en un bloque de una franja, mueve el foco al bloque vecino;
 *         si no, salta al segmento hermano anterior/siguiente.
 *  - Intro: entra en el bloque con foco (comportamiento nativo del enlace) o,
 *           sin foco, en el primer hijo.
 *  - Esc / Retroceso: sube un nivel.
 */
export function useKeyboardNav(segment: Segment | null) {
  const navigate = useNavigate()

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const active = document.activeElement
      if (isTyping(active)) return
      const onBlock = active instanceof HTMLElement && active.hasAttribute('data-segment-block')
      const nothingFocused = !active || active === document.body

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const step = e.key === 'ArrowLeft' ? -1 : 1
        if (onBlock) {
          const bar = active.closest('[data-bar]')
          const blocks = bar
            ? Array.from(bar.querySelectorAll<HTMLElement>('[data-segment-block]'))
            : []
          const target = blocks[blocks.indexOf(active) + step]
          if (target) {
            e.preventDefault()
            target.focus()
            target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          }
          return
        }
        if (!nothingFocused) return
        if (segment) {
          const siblings = getSiblings(segment)
          const target = siblings[siblings.indexOf(segment) + step]
          if (target) {
            e.preventDefault()
            navigate(getUrl(target))
          }
        } else {
          // Portada: las flechas llevan el foco a la franja de eones.
          const first = document.querySelector<HTMLElement>('[data-bar] [data-segment-block]')
          if (first) {
            e.preventDefault()
            first.focus()
          }
        }
        return
      }

      if (e.key === 'Enter' && nothingFocused && segment) {
        const first = getChildren(segment.id)[0]
        if (first) {
          e.preventDefault()
          navigate(getUrl(first))
        }
        return
      }

      if ((e.key === 'Escape' || e.key === 'Backspace') && segment) {
        e.preventDefault()
        const parent = getParent(segment)
        navigate(parent ? getUrl(parent) : '/')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [segment, navigate])
}
