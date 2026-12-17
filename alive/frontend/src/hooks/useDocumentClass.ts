import { useLayoutEffect } from 'react'

// Reference-counted <html> classes replace `body:has(...)` selectors. Those
// make Chrome re-match every dependent rule whenever any element in the page
// mutates, which happens every frame while the film strip moves.
const counts = new Map<string, number>()

export function useDocumentClass(name: string, active = true) {
  useLayoutEffect(() => {
    if (!active) return
    const root = document.documentElement
    counts.set(name, (counts.get(name) ?? 0) + 1)
    root.classList.add(name)
    return () => {
      const next = (counts.get(name) ?? 1) - 1
      if (next > 0) { counts.set(name, next); return }
      counts.delete(name)
      root.classList.remove(name)
    }
  }, [name, active])
}
