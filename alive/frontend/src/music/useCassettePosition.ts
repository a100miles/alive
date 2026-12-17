import { useLayoutEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react'
import { clamp } from '../motion/referenceMotion'

const home = { x: .5, y: 1 }
type Point = typeof home
type Drag = { id: number; start: Point; origin: Point; width: number; height: number }

export function useCassettePosition(shown: boolean, hasTrack: boolean) {
  const player = useRef<HTMLElement>(null)
  const position = useRef(home)
  const drag = useRef<Drag | null>(null)
  const moved = useRef(false)

  // Fractions of the available travel keep the same anchor when the player
  // folds, the viewport rotates or the route temporarily hides the player.
  function place(point: Point) {
    position.current = point
    player.current?.style.setProperty('--tape-x', String(point.x))
    player.current?.style.setProperty('--tape-y', String(point.y))
  }

  useLayoutEffect(() => {
    if (!hasTrack) position.current = home
    if (shown) place(position.current)
    return () => { drag.current = null; moved.current = false }
  }, [shown, hasTrack])

  function travel(element: HTMLElement) {
    const area = element.parentElement!
    return { width: area.clientWidth - element.offsetWidth, height: area.clientHeight - element.offsetHeight }
  }

  function move(origin: Point, dx: number, dy: number, { width, height }: ReturnType<typeof travel>) {
    place({
      x: width > 0 ? clamp(origin.x + dx / width, 0, 1) : origin.x,
      y: height > 0 ? clamp(origin.y + dy / height, 0, 1) : origin.y,
    })
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return
    moved.current = false
    const target = event.target as Element
    if (target.closest('button, input')) return
    const element = event.currentTarget
    drag.current = {
      id: event.pointerId, start: { x: event.clientX, y: event.clientY },
      origin: position.current, ...travel(element),
    }
    // Capturing on the link preserves the normal tap-to-open action.
    const handle = target.closest('a') ?? element
    handle.setPointerCapture(event.pointerId)
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const gesture = drag.current
    if (!gesture || event.pointerId !== gesture.id) return
    const dx = event.clientX - gesture.start.x
    const dy = event.clientY - gesture.start.y
    if (!moved.current && Math.hypot(dx, dy) < 5) return
    moved.current = true
    event.currentTarget.dataset.dragging = 'true'
    move(gesture.origin, dx, dy, gesture)
  }

  function endDrag(event: PointerEvent<HTMLElement>) {
    if (event.pointerId !== drag.current?.id) return
    delete event.currentTarget.dataset.dragging
    drag.current = null
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
    const step = event.shiftKey ? 48 : 12
    const directions: Record<string, Point> = {
      ArrowLeft: { x: -step, y: 0 }, ArrowRight: { x: step, y: 0 },
      ArrowUp: { x: 0, y: -step }, ArrowDown: { x: 0, y: step },
    }
    const delta = directions[event.key]
    if (event.key === 'Home') place(home)
    else if (delta) move(position.current, delta.x, delta.y, travel(event.currentTarget))
    else return
    event.preventDefault()
  }

  return {
    player,
    bind: {
      onPointerDown, onPointerMove, onPointerUp: endDrag, onPointerCancel: endDrag,
      onLostPointerCapture: endDrag, onKeyDown,
      onClickCapture(event: React.MouseEvent<HTMLElement>) {
        if (moved.current && event.detail) {
          event.preventDefault()
          event.stopPropagation()
          moved.current = false
        }
      },
    },
  }
}
