export type Theme = 'light' | 'dark'

const storageKey = 'alive-theme'
const themeColors: Record<Theme, string> = { light: '#f8f7f3', dark: '#151513' }
const listeners = new Set<() => void>()
const systemDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches

function stored(): Theme | null {
  try {
    const value = localStorage.getItem(storageKey)
    return value === 'light' || value === 'dark' ? value : null
  } catch { return null }
}

/** The theme index.html already applied before first paint. */
export function currentTheme(): Theme {
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColors[theme])
  listeners.forEach(listener => listener())
}

/** An explicit choice is remembered; until then the system preference is followed. */
export function setTheme(theme: Theme) {
  try { localStorage.setItem(storageKey, theme) } catch { /* private mode: still apply */ }
  apply(theme)
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const system = () => { if (!stored()) apply(systemDark() ? 'dark' : 'light') }
  media.addEventListener('change', system)
  return () => { listeners.delete(listener); media.removeEventListener('change', system) }
}
