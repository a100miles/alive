import { useEffect, useId, useRef } from 'react'
import gsap from 'gsap'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { useVisibleAnimation } from '../hooks/useVisibleAnimation'
import { PencilMarks } from './PencilMarks'
import './contact-pencil.css'

const wings = [
  'M60 33 Q51 7 14 3 L24 13 L16 12 Q22 22 31 25 L24 24 Q36 43 57 38Z',
  'M61 33 Q41 17 8 21 L19 26 L10 29 Q21 32 31 32 L24 36 Q45 44 59 38Z',
  'M60 34 Q37 33 17 51 L30 49 L24 56 L38 52 L35 61 Q55 54 60 34Z',
  'M60 33 Q48 12 21 9 L28 17 L16 16 Q24 25 32 27 L26 29 Q44 44 60 36Z',
]
const birds = [
  { colour: '#779ecb', outline: '#36486a', beats: 13 },
  { colour: '#e88b5d', outline: '#8c4535', beats: 10 },
  { colour: '#91ad82', outline: '#3c6049', beats: 16 },
  { colour: '#ad99c4', outline: '#58446d', beats: 12 },
]
const body = 'M32 35 Q43 25 60 25 Q63 13 74 17 Q84 20 81 33 C76 53 47 52 32 40 L9 46 L17 37 L7 31Z'

function Bird({ index }: { index: number }) {
  const id = useId()
  const { colour, outline } = birds[index]
  const pigment = `url(#${id})`
  const pose = wings[index % 2]
  return <svg className="contact-bird" viewBox="0 0 94 64" fill="none" focusable="false"
    strokeLinecap="round" strokeLinejoin="round" stroke={outline} strokeWidth="2.4">
    <PencilMarks id={id} seed={index + 17} scale={.58}/>
    <path d="M77 24 L91 28 L78 32Z" fill="#efaa32" stroke="#a45823" strokeWidth="1.8"/>
    <path d={body} fill={colour}/>
    <path d="M41 41 Q57 46 68 32 Q75 28 79 32 Q72 49 51 46Z" fill="#ffedbc" stroke="none"/>
    <path d={body} fill={pigment} strokeWidth="1.25" transform="translate(.7 1)"/>
    <path d="M71 24 q-3 3 1 3 q3 -2 -1 -3 M24 38 l-9 4" stroke="#382d2b"/>
    <path d="M68 31 l5 -2" stroke="#ef7049" strokeWidth="3"/>
    <g className="contact-wing">
      <path d={pose} fill={colour}/>
      <path d={pose} fill={pigment} strokeWidth="1.1" transform="translate(-1 1)"/>
    </g>
  </svg>
}

export function ContactBirds() {
  const { ref, running } = useVisibleAnimation<HTMLDivElement>()
  const reduced = useReducedMotion()
  const flight = useRef<gsap.core.Tween | null>(null)
  useEffect(() => {
    const root = ref.current
    if (!root || reduced) return
    const flock = [...root.querySelectorAll<SVGSVGElement>('.contact-bird')].map((element, index) => ({
      element, paths: element.querySelectorAll('.contact-wing path'), previous: -1, index,
      w: element.clientWidth, h: element.clientHeight,
    }))
    let width = root.clientWidth, height = root.clientHeight
    const resize = new ResizeObserver(() => {
      width = root.clientWidth
      height = root.clientHeight
      for (const b of flock) { b.w = b.element.clientWidth; b.h = b.element.clientHeight }
    })
    resize.observe(root)
    root.classList.add('is-flying')
    const phase = { t: 0 }
    const draw = () => {
      for (const bird of flock) {
        const { index, element, w, h, paths } = bird
        // Keep a bird's length between neighbours and wrap beyond the clip.
        const progress = (phase.t + (index + .5) / flock.length) % 1
        const t = progress * Math.PI * 2
        const x = (width + w + 12) * progress - w - 6
        const y = (height - h) * (.45 + .32 * Math.sin(2 * t + index) + .09 * Math.cos(t))
        gsap.set(element, { x, y, rotation: 6 * Math.cos(t + index) })
        const beat = (progress * birds[index].beats) % 1
        const frame = beat > .6 ? 1 : [0, 1, 2, 1, 3, 1][Math.floor(beat * 10) % 6]
        if (frame !== bird.previous) {
          paths.forEach(path => path.setAttribute('d', wings[frame]))
          bird.previous = frame
        }
      }
    }
    draw()
    const tween = gsap.to(phase, { t: 1, duration: 38, ease: 'none', repeat: -1, paused: true, onUpdate: draw })
    flight.current = tween
    return () => {
      tween.kill()
      flight.current = null
      resize.disconnect()
      root.classList.remove('is-flying')
      flock.forEach(({ element, index, paths }) => {
        gsap.set(element, { clearProps: 'transform' })
        paths.forEach(path => path.setAttribute('d', wings[index % 2]))
      })
    }
  }, [ref, reduced])
  useEffect(() => { flight.current?.paused(!running) }, [running])

  return <div ref={ref} className="contact-sky" aria-hidden="true">
    {birds.map((bird, index) => <Bird key={bird.colour} index={index}/>)}
  </div>
}
