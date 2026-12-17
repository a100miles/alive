import { useSyncExternalStore } from 'react'
import field from './pencil-field.svg'
import gaps from './pencil-gaps.svg'
import colour from './pencil-colour.svg'
import type { BakeRequest, BakeResponse } from './pencilBake.worker'

// The pencil sheets are SVGs built from thousands of <use> strokes. Browsers
// replay vector backgrounds, masks and pattern images on every tile repaint,
// which made scrolling the meadow stutter. Each sheet is drawn once in a worker
// and swapped for a bitmap blob URL; the SVG stays as the CSS fallback
// until then, and both render the same pixels. Blob URLs live for the session.

type Baked = { field?: string; gaps?: string; colour?: string }
let baked: Baked = {}
let started = false
const listeners = new Set<() => void>()

// Drawing a sheet takes seconds of CPU, so it happens in a worker; the main
// thread only receives the finished bitmap.
function bake(worker: Worker, url: string, scale: number) {
  return new Promise<string>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<BakeResponse>) => {
      if ('blob' in data) resolve(URL.createObjectURL(data.blob))
      else reject(new Error(data.error))
    }
    worker.onerror = event => reject(new Error(event.message))
    worker.postMessage({ url: new URL(url, location.href).href, scale } satisfies BakeRequest)
  })
}

function publish(next: Baked) {
  baked = { ...baked, ...next }
  const root = document.documentElement.style
  if (next.field) root.setProperty('--pencil-strokes-baked', `url("${next.field}")`)
  if (next.gaps) root.setProperty('--pencil-gaps-baked', `url("${next.gaps}")`)
  listeners.forEach(listener => listener())
}

/** Starts baking once, when the browser is idle; failures keep the SVG fallbacks. */
export function bakePencilTextures() {
  if (started || typeof window === 'undefined') return
  started = true
  // Enough resolution for laptop HiDPI screens without a huge decoded bitmap.
  const scale = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1 : 1.5)
  const run = async () => {
    if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return
    const worker = new Worker(new URL('./pencilBake.worker.ts', import.meta.url), { type: 'module' })
    try {
      // Colour first: it is small and feeds the sun, moon, tree, flowers and house.
      for (const [key, url, factor] of [['colour', colour, 2], ['gaps', gaps, scale], ['field', field, scale]] as const) {
        try { publish({ [key]: await bake(worker, url, factor) }) } catch { /* keep the SVG */ }
      }
    } finally { worker.terminate() }
  }
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => void run(), { timeout: 500 })
  else setTimeout(() => void run(), 600)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

/** The pencil colour sheet for SVG patterns: the bitmap once baked, else the SVG. */
export function usePencilColour() {
  return useSyncExternalStore(subscribe, () => baked.colour ?? colour, () => colour)
}
