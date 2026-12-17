import { useId, type CSSProperties } from 'react'
import { useVisibleAnimation } from '../hooks/useVisibleAnimation'
import { PencilMarks } from './PencilMarks'

// The outlines wander independently of the colour inside each shape.
type Point = readonly [number, number]

function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

function pencilOutline(points: readonly Point[], seed: number, closed = true) {
  const path = closed ? [...points, points[0]] : points
  return [0, 1].map(pass => path.slice(1).flatMap((end, segment) => {
    const start = path[segment]
    return Array.from({ length: 6 }, (_, step) => {
      const t = (step + 1) / 6
      const wobble = (noise(seed + segment * 13 + step * 7 + pass * 101) - .5) * 1.4
      return `L${(start[0] + (end[0] - start[0]) * t + wobble).toFixed(1)},${(start[1] + (end[1] - start[1]) * t + wobble * .8).toFixed(1)}`
    })
  }).join(' ')).map((body, pass) => `M${(path[0][0] + pass * .6).toFixed(1)},${(path[0][1] + pass * .4).toFixed(1)} ${body}`)
}

function hatch(x: number, y: number, width: number, height: number, seed: number, spacing = 3.4) {
  const lines: string[] = []
  for (let index = 0; index < width * height / (spacing * 67); index++) {
    const k = seed * 137 + index * 11
    const start = x + width * noise(k)
    const top = y + height * noise(k + 1)
    const run = 4 + 22 * noise(k + 2)
    const slope = (seed % 3 === 2 ? -1 : 1) * run * (.28 + noise(k + 3))
    const pt = (a: number, b: number) => `${a.toFixed(1)} ${b.toFixed(1)}`
    lines.push(`M${pt(start, top)} q${pt(run * .34, slope * .53 - 2)} ${pt(run, slope)}
      l${pt(-run * .85, -slope * .85 + 3)} ${pt(run * .73, slope * .72 + 2)}`)
  }
  return lines.join(' ')
}

const shapes = {
  chimney: [[128, 64], [130, 31], [149, 29], [148, 78]],
  walls: [[37, 84], [166, 88], [163, 166], [102, 169], [40, 166]],
  roof: [[20, 95], [60, 59], [94, 23], [138, 59], [182, 92], [136, 94], [83, 92]],
  door: [[87, 169], [85, 119], [115, 116], [116, 168]],
  windowLeft: [[49, 107], [75, 105], [76, 134], [51, 133]],
  windowRight: [[127, 105], [154, 107], [153, 133], [126, 132]],
} satisfies Record<string, readonly Point[]>

type ShapeName = keyof typeof shapes
const fills: { shape: ShapeName, color: string, base: string, seed: number, spacing?: number }[] = [
  { shape: 'chimney', color: '#8f362c', base: '#b5483b', seed: 5 },
  { shape: 'walls', color: '#e0b672', base: '#ffedbd', seed: 11, spacing: 4.2 },
  { shape: 'roof', color: '#af2e20', base: '#e25338', seed: 23, spacing: 3 },
  { shape: 'door', color: '#5a3b24', base: '#a55b34', seed: 31, spacing: 2.8 },
  { shape: 'windowLeft', color: '#d8ab2f', base: '#f6d873', seed: 41 },
  { shape: 'windowRight', color: '#d8ab2f', base: '#f6d873', seed: 47 },
]

function bounds(points: readonly Point[]) {
  const xs = points.map(point => point[0])
  const ys = points.map(point => point[1])
  return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) }
}

const polygon = (points: readonly Point[]) => points.map(point => point.join(',')).join(' ')
const hatches = fills.map(fill => { const box = bounds(shapes[fill.shape]); return hatch(box.x, box.y, box.width, box.height, fill.seed, fill.spacing) })
const outlines = fills.map(({ shape }, index) => pencilOutline(shapes[shape], index * 37 + 3))
const mullions = ['M62 106 L63 133 M50 119 Q62 121 76 119', 'M141 106 L139 133 M127 119 L153 120']
const houseView = '0 -44 220 222'
const wisps = [
  'M139 28 C127 20 153 14 139 7 Q134 4 138 0',
  'M138 28 C152 20 130 15 143 9 Q148 6 145 0',
  'M141 28 Q131 23 142 16 C151 10 132 8 142 -2',
]

export function PencilHouse() {
  const id = useId()
  const { ref, running } = useVisibleAnimation<HTMLDivElement>()
  return <div ref={ref} className="pencil-house" data-running={running} aria-hidden="true">
  <svg className="pencil-house-art" viewBox={houseView}
    fill="none" focusable="false" strokeLinecap="round" strokeLinejoin="round">
    <PencilMarks id={`${id}-rub`} seed={7}/>
    <defs>
      {fills.map(fill => <clipPath key={fill.shape} id={`${id}-${fill.shape}`}><polygon points={polygon(shapes[fill.shape])}/></clipPath>)}
      <radialGradient id={`${id}-light`}>
        <stop stopColor="#fff6a2"/>
        <stop offset=".45" stopColor="#ffd14d" stopOpacity=".86"/>
        <stop offset="1" stopColor="#ffab30" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <g stroke="#472e22" strokeWidth="2.8">
      <path d="M15 168 Q47 165 94 170 T185 167 M27 172 Q77 168 105 172 T193 170" opacity=".65"/>
      {fills.map((fill, index) => <g key={fill.shape}>
        <g clipPath={`url(#${id}-${fill.shape})`} stroke="none">
          <polygon points={polygon(shapes[fill.shape])} fill={fill.base} opacity={fill.shape.startsWith('window') ? .88 : 1}/>
          <path d={hatches[index]} stroke={fill.color} strokeWidth="1.75" opacity=".72"/>
          <polygon points={polygon(shapes[fill.shape])} fill={`url(#${id}-rub)`}/>
        </g>
        {outlines[index].map((d, pass) => <path key={pass} d={d} strokeWidth={pass ? 1.25 : 2.45}/>)}
      </g>)}
      <g className="pencil-window-light" stroke="none">
        <circle cx="63" cy="120" r="36" fill={`url(#${id}-light)`}/>
        <circle cx="140" cy="119" r="36" fill={`url(#${id}-light)`}/>
        <polygon points={polygon(shapes.windowLeft)} fill="#fff399"/>
        <polygon points={polygon(shapes.windowRight)} fill="#fff399"/>
        <path d="M52 117 l9 -8 M54 128 l18 -18 M65 130 l8 -8 M130 116 l8 -7 M130 128 l19 -18 M141 130 l9 -10"
          stroke="#ffcd4a" strokeWidth="2.6" opacity=".68"/>
      </g>
      <polygon points={polygon(shapes.windowLeft)} strokeWidth="2.2"/>
      <polygon points={polygon(shapes.windowRight)} strokeWidth="2.2"/>
      {mullions.map(d => <path key={d} d={d} strokeWidth="2.4"/>)}
      <path d="M126 31 l1 -6 26 -2 -1 8 -26 1Z" fill="#bf4d36"/>
      <path d="M131 41 l16 -1 M130 52 l16 -2 M138 32 l1 8 M143 41 l-1 9" strokeWidth="1.6"/>
      <path d="M20 95 L63 56 L94 24 Q138 63 181 92 M38 99 Q94 95 166 98" strokeWidth="1.6"/>
      <path d="M37 88 l17 -17 -10 14 16 -16 M66 58 l17 -18 -8 12 M109 43 l10 7 -4 -5 M147 73 l17 13 -13 -7 M62 88 l9 -9"
        stroke="#ffd591" strokeWidth="1.8" opacity=".8"/>
      <path d="M49 137 l29 -1 M124 135 l31 2 M91 124 l2 38 M109 123 l1 40" strokeWidth="2"/>
      <path d="M109 145 q-6 1 -3 -4 q5 -2 3 4" fill="#f6d873" strokeWidth="1.7"/>
      <path d="M94 77 Q73 64 81 57 Q88 51 94 60 Q103 48 108 58 Q112 64 94 77Z" fill="#ffe1a2" strokeWidth="2.2"/>
      <path d="M88 63 l3 5 9 -8 -6 10" stroke="#edac62" strokeWidth="2"/>
    </g>
  </svg>
  {/* Each wisp is its own small layer outside the masked drawing, so the smoke
      animates on the compositor instead of repainting the whole house every frame. */}
  {wisps.map((d, index) => <svg key={d} className="pencil-smoke" viewBox={houseView} fill="none" focusable="false"
    style={{ '--smoke-delay': `${index * -1.8}s` } as CSSProperties}>
    <path d={d} stroke="#eee8d7" strokeWidth="2.7" strokeLinecap="round"/>
  </svg>)}
  </div>
}
