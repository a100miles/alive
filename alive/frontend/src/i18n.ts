import { useSyncExternalStore } from 'react'
import { strings, type Strings } from './strings'

export type Lang = 'en' | 'ru'

// Mirrors theme.ts: an explicit choice is remembered; until then the browser
// language decides. index.html applies the same rule before first paint.
const storageKey = 'alive-lang'
const listeners = new Set<() => void>()

/** The language index.html already applied to <html lang>. */
export function currentLang(): Lang {
  return document.documentElement.lang === 'ru' ? 'ru' : 'en'
}

export function setLang(lang: Lang) {
  try { localStorage.setItem(storageKey, lang) } catch { /* private mode: still apply */ }
  document.documentElement.lang = lang
  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribe, currentLang, () => 'en' as Lang)
}

/** Interface strings in the current language. */
export function useT(): Strings {
  return strings[useLang()]
}

