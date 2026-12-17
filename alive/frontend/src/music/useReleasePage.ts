import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import type { Release } from '../types'
import { useReducedMotion } from '../hooks/useReducedMotion'

export function useReleasePage(items: Release[], selected: number, goTo: (index: number, immediate?: boolean) => void) {
  const root = useRef<HTMLElement>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const [target, setTarget] = useState<number | null>(null)
  const detail = items.findIndex(item => location.hash === '#' + encodeURIComponent(item.id))
  const previous = useRef(detail)
  const fromArchive = Boolean(location.state?.fromArchive)

  const show = useCallback((index: number) => {
    navigate({ hash: encodeURIComponent(items[index].id) }, {
      replace: detail >= 0, state: { fromArchive: detail < 0 || fromArchive },
    })
  }, [detail, fromArchive, items, navigate])

  useLayoutEffect(() => {
    const container = root.current
    if (target === null || !container) return
    const next = target !== selected
    const finish = () => {
      if (!container.closest('[inert]')) show(target)
      setTarget(null)
    }
    if (reduced) {
      const frame = requestAnimationFrame(finish)
      return () => cancelAnimationFrame(frame)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setTarget(null)
      requestAnimationFrame(() => container.querySelector<HTMLElement>(next ? '.following-release' : '.archive-disc.is-active')?.focus({ preventScroll: true }))
    }
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: finish })
      if (next) {
        timeline.to('.following-label, .following-title', { clipPath: 'inset(0 50%)', duration: .42, ease: 'power2.in' })
          .to('.following-release .disc-object', { rotation: 155, yPercent: 55, duration: .55, ease: 'power3.in' }, 0)
          .to('.following-release .disc-hover-contour', { opacity: 0, duration: .18 }, 0)
        return
      }
      timeline.to('.release-introduction, .disc-navigation', { opacity: 0, duration: .22 }, 0)
      const others = container.querySelectorAll('.archive-disc:not(.is-active) .disc-plane')
      if (others.length) timeline.to(others, { scale: .65, opacity: 0, duration: .34, ease: 'power2.in' }, .02)
      timeline.to('.archive-disc.is-active .disc-plane', {
        rotationY: -56, rotationZ: 30, scale: .015, duration: .62, ease: 'power3.in', force3D: true,
      }, .19)
    }, root)
    window.addEventListener('keydown', escape)
    return () => { window.removeEventListener('keydown', escape); context.revert() }
  }, [target, selected, show, reduced])

  useLayoutEffect(() => {
    if (detail >= 0 && selected !== detail) {
      goTo(detail, true)
      return
    }
    if (previous.current === detail) return
    previous.current = detail
    if (detail >= 0) root.current?.querySelector('.release-details')?.scrollIntoView({ behavior: 'instant' })
    const frame = requestAnimationFrame(() => {
      const container = root.current
      if (!container || container.closest('[inert]')) return
      // SceneRoutes performs its own scroll and heading handoff on navigation.
      if (detail < 0) window.scrollTo({ top: 0, behavior: 'instant' })
      container.querySelector<HTMLElement>(detail >= 0 ? '.notes-title' : '.archive-disc.is-active')
        ?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [detail, goTo, selected])

  const back = () => {
    if (detail >= 0) {
      if (fromArchive) navigate(-1)
      else navigate('/music', { replace: true })
    } else {
      root.current?.querySelector('.music-scene')?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
      root.current?.querySelector<HTMLElement>('.archive-disc.is-active')?.focus({ preventScroll: true })
    }
  }
  const open = (index: number) => {
    if (reduced) show(index)
    else setTarget(index)
  }
  return { root, detail, opening: target !== null, open, back }
}
