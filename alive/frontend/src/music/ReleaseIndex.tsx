import { useId, useRef, useState } from 'react'
import { ChevronUp } from 'lucide-react'
import { useT } from '../i18n'
import type { Release } from '../types'

export const numberLabel = (value: number) => String(value).padStart(2, '0')

export function ReleaseIndex({ items, current, select }: {
  items: Release[]
  current: number
  select: (index: number) => void
}) {
  const list = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const t = useT()
  function close() {
    setOpen(false)
    toggle.current?.focus({ preventScroll: true })
  }
  return <div className="release-index"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
    onKeyDown={event => { if (event.key === 'Escape' && open) { event.stopPropagation(); close() } }}>
    <button ref={toggle} aria-expanded={open} aria-controls={list} onClick={() => setOpen(!open)}>
      {t.music.index} <sup>{numberLabel(items.length)}</sup><ChevronUp size={15} />
    </button>
    <ol id={list} hidden={!open}>
      {items.map((item, index) => <li key={item.id}>
        <button aria-current={index === current ? 'true' : undefined}
          onClick={() => { select(index); close() }}>
          <span>{numberLabel(index + 1)}</span>{item.title}
        </button>
      </li>)}
    </ol>
  </div>
}
