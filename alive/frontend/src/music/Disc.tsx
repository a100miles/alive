import { memo, useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import type { Release } from '../types'
import { CoverArt } from './CoverArt'
import { useT } from '../i18n'
import './disc-contour.css'
import './disc.css'

export const Disc = memo(function Disc({ item, eager, playing = false }: {
  item: Release
  eager: boolean
  playing?: boolean
}) {
  const t = useT()
  return <span className="disc-plane" aria-hidden="true">
    <span className="disc-object" data-print={item.id}>
      <CoverArt className="disc-art" src={item.coverImage} loading={eager ? 'eager' : 'lazy'} />
      <span className="disc-print"><span>{item.title}</span></span>
      <span className="disc-finish" />
      <span className="disc-hub" />
      {playing && <span className="disc-play-state">{t.music.playing}</span>}
    </span>
    <svg className="disc-hover-contour" viewBox="0 0 200 200">
      <path pathLength="1" d="M13 143 Q6 131 5 112 T7 78 C9 66 18 55 24 44 S47 21 56 17 C69 11 90 5 102 5 Q122 5 138 13 C146 18 153 19 162 28 S182 49 186 60 C192 78 198 92 195 106 S191 132 185 144 C177 159 160 176 147 182 Q120 196 101 196 T62 188 C46 180 28 167 20 155 Z" />
      <path pathLength="1" d="M77 6 Q93 1 107 3 C125 6 134 9 150 19 S177 40 183 55 Q194 75 193 99 C192 116 193 131 184 144 S168 169 150 182 Q131 194 105 194 C99 195 93 199 82 196 C68 193 43 183 33 173 S16 152 9 137 C3 124 2 101 4 89 Q9 62 19 50 C31 34 35 26 50 19 Q61 12 77 6 Z" />
    </svg>
  </span>
})

// Keep pointer lighting on the printed face separate from the camera motion.
export function useDiscTilt(reduced: boolean, count: number, disabled: boolean) {
  const stage = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = stage.current
    if (!root || reduced || disabled) return
    const context = gsap.context(() => {
      const cleanups = Array.from(root.querySelectorAll<HTMLElement>('.archive-disc')).map(disc => {
        const plane = disc.querySelector<HTMLElement>('.disc-plane')
        const finish = plane?.querySelector<HTMLElement>('.disc-finish')
        if (!plane || !finish) return () => {}
        const turnX = gsap.quickTo(plane, 'rotationX', { duration: .45, ease: 'power3.out' })
        const turnY = gsap.quickTo(plane, 'rotationY', { duration: .45, ease: 'power3.out' })
        const light = gsap.quickTo(finish, 'rotation', { duration: .5, ease: 'power3.out' })
        const reset = () => { turnX(0); turnY(0); light(0) }
        const follow = (event: PointerEvent) => {
          if (event.pointerType === 'touch' || event.buttons) return
          const x = event.clientX / window.innerWidth - .5
          const y = event.clientY / window.innerHeight - .5
          turnX(-y * 8)
          turnY(x * 10)
          light(x * 130 + y * 70)
        }
        disc.addEventListener('pointermove', follow)
        disc.addEventListener('pointerleave', reset)
        return () => {
          disc.removeEventListener('pointermove', follow)
          disc.removeEventListener('pointerleave', reset)
        }
      })
      return () => cleanups.forEach(cleanup => cleanup())
    }, root)
    return () => context.revert()
  }, [reduced, count, disabled])
  return stage
}
