import { setLang, useLang, useT, type Lang } from '../i18n'

const langs: readonly Lang[] = ['en', 'ru']

/** "en / ru": two text buttons; the current language is pressed and inked. */
export function LanguageToggle({ className = '' }: { className?: string }) {
  const lang = useLang()
  const t = useT()
  return <div className={`lang-toggle ${className}`} role="group" aria-label={t.navigation.language}>
    {langs.map((code, index) => <span key={code} className="lang-option">
      {index > 0 && <span className="lang-slash" aria-hidden="true">/</span>}
      <button type="button" lang={code} aria-pressed={lang === code} aria-label={t.navigation.switchTo[code]}
        onClick={() => { if (lang !== code) setLang(code) }}>{code}</button>
    </span>)}
  </div>
}
