import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { X } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { FilmGrain } from './FilmGrain'
import { LanguageToggle } from './LanguageToggle'
import { useT } from '../i18n'

const routes = [{ to: '/', key: 'home' }, { to: '/photography', key: 'photography' }, { to: '/music', key: 'music' }, { to: '/about', key: 'about' }, { to: '/contact', key: 'contact' }] as const
export function Navigation() {
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const location = useLocation()
  const t = useT()
  const links = routes.map(route => ({ to: route.to, label: t.nav[route.key] }))
  useEffect(() => { dialog.current?.close() }, [location.pathname])
  useEffect(() => {
    if (!open) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = old }
  }, [open])
  return <header className="site-header">
    <nav className="desktop-nav" aria-label={t.navigation.main}>{links.map((link, index) => <NavLink key={link.to} to={link.to} end><span className="nav-label" style={{ '--nav-delay': `${index * 45}ms` } as CSSProperties}>{link.label}</span></NavLink>)}</nav>
    <button className="menu-toggle" aria-label={t.navigation.openMenu} aria-haspopup="dialog" aria-expanded={open} onClick={() => { setOpen(true); dialog.current?.showModal() }}>{t.navigation.menu}</button>
    <LanguageToggle/>
    <ThemeToggle/>
    <dialog ref={dialog} className="mobile-menu" aria-label={t.navigation.dialog} onClose={() => setOpen(false)}>
      <div className="mobile-menu-top"><button className="icon-button" aria-label={t.navigation.closeMenu} onClick={() => dialog.current?.close()}><X size={24}/></button></div>
      <nav aria-label={t.navigation.mobile}>{links.map((link, index) => <NavLink key={link.to} to={link.to} end onClick={() => dialog.current?.close()}><span className="nav-label" style={{ '--nav-delay': `${index * 45}ms` } as CSSProperties}>{link.label}</span></NavLink>)}</nav>
      <p>{t.navigation.tagline}</p>
      <LanguageToggle className="lang-toggle--menu"/>
      {/* The modal sits in the top layer, above the page grain, so it carries its own. */}
      <FilmGrain className="menu-grain"/>
    </dialog>
  </header>
}

