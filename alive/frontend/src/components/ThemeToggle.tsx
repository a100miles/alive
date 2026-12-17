import { useSyncExternalStore, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { Moon, Sun } from 'lucide-react'
import { currentTheme, setTheme, subscribeTheme, type Theme } from '../theme'
import { useT } from '../i18n'

type ViewTransitionDocument = Document & { startViewTransition?: (update: () => void) => { finished: Promise<void> } }

export function useThemeToggle(effect: 'circle' | 'sky' = 'circle') {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, () => 'light' as Theme)
  const dark = theme === 'dark'
  const t = useT()

  const toggle = (event: MouseEvent<HTMLElement>) => {
    const next: Theme = dark ? 'light' : 'dark'
    const doc = document as ViewTransitionDocument
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || !doc.startViewTransition) { setTheme(next); return }
    const rootElement = document.documentElement
    // Both effects are compositor cross-fades of two snapshots, so the page is
    // painted once per theme instead of every frame. Home fades and keeps the
    // pencil sky as its own live layer, so the sun and moon still fly their arcs.
    rootElement.dataset.themeTransition = effect
    const box = event.currentTarget.getBoundingClientRect()
    const x = box.left + box.width / 2, y = box.top + box.height / 2
    const root = document.documentElement.style
    root.setProperty('--theme-x', `${x}px`)
    root.setProperty('--theme-y', `${y}px`)
    root.setProperty('--theme-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
    const transition = doc.startViewTransition(() => flushSync(() => setTheme(next)))
    void transition.finished.finally(() => { delete rootElement.dataset.themeTransition })
  }

  return { dark, toggle, label: dark ? t.theme.toLight : t.theme.toDark }
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { dark, toggle, label } = useThemeToggle()
  const t = useT()
  return <button type="button" className={`theme-toggle ${className}`} onClick={toggle}
    aria-label={label} title={dark ? t.theme.light : t.theme.dark}>
    <Sun className="theme-icon theme-icon--sun" size={18} strokeWidth={1.6} aria-hidden="true"/>
    <Moon className="theme-icon theme-icon--moon" size={17} strokeWidth={1.6} aria-hidden="true"/>
  </button>
}
