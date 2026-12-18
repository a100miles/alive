import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { clamp, modulo, motion } from './referenceMotion'
import { advanceDisc, discWheelGoal } from './discMotion'

interface Options { count: number; initial?: number; loop?: boolean; axis: 'x' | 'y'; step: number; mediaOnly?: boolean; snapWheel?: boolean; touchMediaBothAxes?: boolean; render: (position: number, velocity: number) => void }
export function useKineticSelection({ count, initial = 0, loop = false, axis, step, mediaOnly = false, snapWheel = false, touchMediaBothAxes = false, render }: Options) {
  const reduced = useReducedMotion()
  const surface = useRef<HTMLDivElement>(null)
  const model = useRef({ position: initial, goal: initial, previous: initial, velocity: 0 })
  const frame = useRef<number | null>(null)
  const renderRef = useRef(render)
  const drag = useRef<{ id: number; originX: number; originY: number; axis: 'x' | 'y'; bothAxes: boolean; start: number; last: number; time: number; velocity: number; moved: boolean } | null>(null)
  const suppress = useRef(0)
  const selectionIntent = useRef<number | null>(null)
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const tween = useRef<gsap.core.Tween | null>(null)
  const [index, setIndex] = useState(initial)
  useLayoutEffect(() => { renderRef.current = render; render(model.current.position, 0) }, [render])
  const bounded = useCallback((value: number) => loop ? value : clamp(value, 0, Math.max(0, count - 1)), [loop, count])
  const paint = useCallback(() => {
    const state = model.current
    renderRef.current(state.position, snapWheel ? state.velocity : state.position - state.previous)
    state.previous = state.position
    setIndex(selectionIntent.current ?? (loop ? modulo(Math.round(state.position), count) : clamp(Math.round(state.position), 0, Math.max(0, count - 1))))
  }, [count, loop, snapWheel])
  const stop = useCallback(() => {
    tween.current?.kill()
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    model.current.velocity = 0
    clearTimeout(wheelTimer.current)
  }, [])
  const animate = useCallback((goal: number, duration: number) => {
    model.current.goal = bounded(goal)
    if (reduced || duration === 0) {
      stop()
      model.current.position = snapWheel ? Math.round(model.current.goal) : model.current.goal
      paint()
      selectionIntent.current = null
      return
    }
    if (snapWheel) {
      if (frame.current !== null) return
      let last = performance.now()
      const glide = (now: number) => {
        const settled = advanceDisc(model.current, clamp((now - last) / 1000, 0, .064), !!drag.current?.moved)
        last = now
        paint()
        if (settled) selectionIntent.current = null
        frame.current = settled ? null : requestAnimationFrame(glide)
      }
      frame.current = requestAnimationFrame(glide)
      return
    }
    tween.current?.kill()
    tween.current = gsap.to(model.current, { position: model.current.goal, duration, ease: 'power3.out', onUpdate: paint, onComplete: () => { selectionIntent.current=null; paint(); renderRef.current(model.current.position, 0) } })
  }, [bounded, reduced, paint, snapWheel, stop])
  const goTo = useCallback((next: number, immediate = false) => {
    clearTimeout(wheelTimer.current)
    let goal = next
    if (loop && count > 1) goal = model.current.position + modulo(next - model.current.position + count / 2, count) - count / 2
    selectionIntent.current=loop?modulo(Math.round(goal),count):bounded(Math.round(goal))
    setIndex(selectionIntent.current)
    animate(goal, immediate ? 0 : motion.settle)
  }, [loop, count, animate, bounded])
  const move = useCallback((delta: number) => {
    clearTimeout(wheelTimer.current)
    const goal=Math.round(model.current.goal)+delta
    selectionIntent.current=loop?modulo(goal,count):bounded(goal)
    setIndex(selectionIntent.current)
    animate(goal,motion.settle)
  }, [animate,loop,count,bounded])

  useEffect(() => {
    const element = surface.current
    if (!element) return
    let lastWheel = -Infinity
    let direction = 0
    let atEdge = -Infinity
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || count < 2 || drag.current || (event.target as HTMLElement).closest('input,select')) return
      if (mediaOnly && !(event.target as HTMLElement).closest('button') && document.activeElement !== element) return
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1
      if (!delta) return
      if (snapWheel) {
        if (window.scrollY > 1 || element.closest('[inert]')) return
        const sign = Math.sign(delta)
        const fresh = event.timeStamp - lastWheel > 120 || sign !== direction
        lastWheel = event.timeStamp
        direction = sign
        const { goal, position } = model.current
        if (sign < 0 ? goal <= 0 : goal >= count - 1) {
          if (!fresh && event.timeStamp - atEdge < 360) event.preventDefault()
          return
        }
        event.preventDefault()
        clearTimeout(wheelTimer.current)
        selectionIntent.current = null
        const next = discWheelGoal(delta * unit, goal, position, step)
        if (next <= 0 || next >= count - 1) atEdge = event.timeStamp
        animate(next, motion.settle)
        if (!Number.isInteger(next)) {
          wheelTimer.current = setTimeout(() => animate(Math.round(model.current.goal), motion.settle), 100)
        }
        return
      }
      if (!loop && ((model.current.goal <= 0 && delta < 0) || (model.current.goal >= count - 1 && delta > 0))) return
      event.preventDefault()
      selectionIntent.current=null
      clearTimeout(wheelTimer.current)
      animate(model.current.goal + clamp(delta * unit, -600, 600) / Math.max(1, step * .86), motion.follow)
      wheelTimer.current = setTimeout(() => animate(Math.round(model.current.goal), motion.settle), 110)
    }
    element.addEventListener('wheel', wheel, { passive: false })
    return () => { element.removeEventListener('wheel', wheel); clearTimeout(wheelTimer.current) }
  }, [animate, count, loop, step, mediaOnly, snapWheel])
  useEffect(() => stop, [stop])
  useLayoutEffect(() => {
    if (reduced) animate(Math.round(model.current.goal), 0)
  }, [reduced, animate])

  const pointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || !event.isPrimary || count < 2) return
    const onMedia = !!(event.target as HTMLElement).closest('button')
    if (mediaOnly && !onMedia) return
    // A fresh press is intentional, even immediately after a swipe.
    suppress.current = 0
    const coordinate = axis === 'x' ? event.clientX : event.clientY
    drag.current = {
      id: event.pointerId, originX: event.clientX, originY: event.clientY, axis,
      bothAxes: touchMediaBothAxes && onMedia && event.pointerType === 'touch',
      start: model.current.position, last: coordinate, time: event.timeStamp, velocity: 0, moved: false,
    }
  }
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    if (!gesture.moved && gesture.bothAxes) {
      const dx = Math.abs(event.clientX - gesture.originX)
      const dy = Math.abs(event.clientY - gesture.originY)
      gesture.axis = dx >= dy ? 'x' : 'y'
      gesture.last = gesture.axis === 'x' ? gesture.originX : gesture.originY
    }
    const coordinate = gesture.axis === 'x' ? event.clientX : event.clientY
    const distance = (gesture.axis === 'x' ? gesture.originX : gesture.originY) - coordinate
    if (!gesture.moved && Math.abs(distance) < 6) return
    if (!gesture.moved) {
      clearTimeout(wheelTimer.current)
      selectionIntent.current = null
      gesture.start = model.current.position
      gesture.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    gesture.velocity = (gesture.last - coordinate) / Math.max(1, event.timeStamp - gesture.time)
    gesture.last = coordinate; gesture.time = event.timeStamp
    animate(gesture.start + distance / Math.max(1, step), motion.follow)
  }
  const pointerEnd = (event: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    if (!gesture.moved) return
    suppress.current = performance.now() + 350
    const projection = !cancelled && event.timeStamp - gesture.time < 100 ? clamp(gesture.velocity * motion.projectionMs / Math.max(1, step), -1.5, 1.5) : 0
    const destination = Math.round(model.current.goal + projection)
    animate(destination, motion.settle)
  }
  return { surface, index, goTo, move,
    bind: { onPointerDown: pointerDown, onPointerMove: pointerMove, onPointerUp: (e: PointerEvent<HTMLDivElement>) => pointerEnd(e), onPointerCancel: (e: PointerEvent<HTMLDivElement>) => pointerEnd(e, true), onLostPointerCapture: (e: PointerEvent<HTMLDivElement>) => { if(e.target===e.currentTarget)pointerEnd(e,true) },
      onClickCapture: (event: React.MouseEvent<HTMLDivElement>) => { if (event.detail && performance.now() < suppress.current) { event.preventDefault(); event.stopPropagation() } },
    },
  }
}
