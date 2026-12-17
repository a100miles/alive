import { useId, type CSSProperties } from 'react'
import { useVisibleAnimation } from '../hooks/useVisibleAnimation'
import { useThemeToggle } from './ThemeToggle'
import { PencilMarks } from './PencilMarks'

// Fixed seeds keep the pencil marks stable across renders and motion changes.
function noise(seed: number) {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

// Individually placed gestures, rather than a radial sunburst. Each pencil
// pass wanders around its own gesture and leaves several fine pigment tracks.
const rayGestures = [
  [[111, 23], [99, 25], [91, 24], [78, 28], [61, 29]],
  [[117, 47], [108, 50], [101, 55], [91, 57]],
  [[133, 67], [124, 73], [116, 75], [108, 81], [96, 83]],
  [[151, 82], [145, 91], [137, 97], [133, 105], [122, 112]],
  [[170, 91], [166, 103], [160, 111], [158, 122]],
  [[188, 97], [189, 108], [187, 117], [189, 132]],
  [[210, 94], [211, 101], [210, 111], [213, 119]],
  [[230, 86], [239, 99], [248, 109], [252, 115]],
  [[247, 66], [266, 76], [273, 79], [285, 86]],
  [[262, 37], [276, 37], [296, 42]],
  [[263, 12], [273, 8], [290, 4], [301, 4]],
  [[254, -14], [269, -23], [278, -27]],
  [[236, -39], [244, -49], [248, -58]],
  [[152, -45], [143, -54], [136, -59]],
  [[127, -16], [100, -28], [91, -36]],
]
const rays = rayGestures.flatMap((gesture, ray) =>
  Array.from({ length: 4 }, (_, trace) => {
    const seed = ray * 57 + trace * 13
    const points = gesture.map(([x, y], point) => [
      x + (noise(seed + point) - .5) * 4.5 + trace * .7,
      y + (noise(seed + point + 31) - .5) * 4 + trace * .5,
    ])
    return {
      tracks: Array.from({ length: 3 }, (_, track) => points.map(([x, y], point) =>
        `${point ? 'L' : 'M'}${(x + (noise(seed + point + track * 19) - .5) * 1.2).toFixed(2)},${(y + (track - 1) * .65).toFixed(2)}`,
      ).join(' ')),
      pressure: .6 + noise(seed + 9) * .55,
    }
  }),
)

// One layer per pencil pass (each ray has four passes).
const rayFrames = [0, 1, 2, 3]
const rayWax = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='220' height='190' viewBox='0 0 220 190'><filter id='w' filterUnits='userSpaceOnUse' x='0' y='0' width='220' height='190'><feTurbulence type='fractalNoise' baseFrequency='.65' numOctaves='3' seed='7'/><feColorMatrix type='luminanceToAlpha'/><feComponentTransfer><feFuncA type='discrete' tableValues='0 .2 .65 .9 1'/></feComponentTransfer></filter><rect width='220' height='190' filter='url(#w)'/></svg>")}")`
const rayMask = { maskImage: rayWax, WebkitMaskImage: rayWax, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" } as CSSProperties

// Complete the far side of each face, which comes into view as it crosses the sky.
const sun = 'M127 -12 C121 8 120 34 138 53 Q156 79 186 78 Q205 81 231 70 C268 49 259 -14 226 -37 Q204 -55 173 -47 Q141 -44 127 -12Z'
const moon = 'M127 -12 Q119 13 129 35 C140 68 169 86 195 83 Q214 85 234 72 C274 45 266 -18 229 -40 Q203 -57 178 -50 Q141 -48 127 -12Z'
const skyView = '0 -65 320 255'

export function PencilSky() {
  const id = useId()
  const { ref, running } = useVisibleAnimation<HTMLButtonElement>()
  // On Home the drawn sun (or moon at night) is the theme switch.
  const theme = useThemeToggle('sky')
  return <div className="home-pencil">
    <button ref={ref} className="pencil-sun" type="button" data-running={running}
      aria-label={theme.label} title={theme.label} onClick={theme.toggle}>
      <span className="pencil-sky pencil-sky--sun">
        <svg viewBox={skyView} fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
          <PencilMarks id={`${id}-sun`} seed={6} scale={.95}/>
          <path d={sun} fill="#ffda53" stroke="#e99b20" strokeWidth="3"/>
          <path d={sun} fill={`url(#${id}-sun)`}/>
          <path d="M130 -6 Q117 27 143 57 T223 72 M130 36 Q134 50 149 62" stroke="#d68822" strokeWidth="1.5"/>
          <path d="M133 9 l14 -17 -12 24 9 -11 M154 56 l7 6 9 -1 M197 66 l18 -11 -9 10 17 -11 M222 3 l-6 13 12 -9" stroke="#fff4a2" strokeWidth="2.6"/>
          <path d="M153 21 q-2 3 -1 7 M188 15 l1 6 M160 43 Q174 59 191 36" stroke="#824324" strokeWidth="3.8"/>
          <path d="M141 38 l9 -4 -7 8 10 -5 M198 30 l9 -5 -6 8 8 -4" stroke="#f28341" strokeWidth="3.2"/>
        </svg>
        {/* Line boil: each pencil pass is its own layer and they take turns via opacity,
            which the compositor animates without main-thread style or paint work. */}
        <span className="pencil-ray-bundle">
          {rayFrames.map(frame => <svg key={frame} className="pencil-rays" viewBox={skyView} fill="none" aria-hidden="true" focusable="false"
            style={{ ...rayMask, '--frame': frame } as CSSProperties}>
            <g strokeLinecap="round" strokeLinejoin="round">
              {rays.map((ray, index) => index % rayFrames.length === frame && <g key={index} stroke={index % 3 === 0 ? '#eb9022' : '#f9b91b'}>
                {ray.tracks.map((d, track) => <path key={track} d={d} strokeWidth={ray.pressure * (track === 1 ? 1 : .55)}/>)}
              </g>)}
            </g>
          </svg>)}
        </span>
      </span>
      <span className="pencil-sky pencil-sky--moon">
        <span className="pencil-moon">
          <svg className="pencil-moon-face" viewBox={skyView} fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
            <PencilMarks id={`${id}-moon`} seed={9} scale={.95}/>
            <path d={moon} fill="#eee2ac" stroke="#fff3c9" strokeWidth="3.3"/>
            <path d={moon} fill={`url(#${id}-moon)`}/>
            <path d="M128 1 Q121 35 149 62 Q173 86 211 80 M158 72 l13 6" stroke="#b09969" strokeWidth="1.8"/>
            <path d="M136 17 l-2 9 4 -6 M146 49 l7 9 -2 -6 M168 65 l6 6 5 -7 M208 12 l-6 11 9 -5" stroke="#fffde9" strokeWidth="2.8"/>
            <path d="M136 7 q-1 -7 7 -7 q7 1 5 8 q-2 6 -9 4 Z M184 69 q-2 -7 6 -9 q7 1 6 7 q-2 6 -9 5 Z M203 45 q-2 -4 4 -6 q5 0 4 5 q-2 6 -8 1Z"
              fill="#cbc089" stroke="#baa76f" strokeWidth="1.8"/>
            <path d="M145 26 q7 9 15 -1 M180 20 q8 9 15 -1 M162 47 q10 7 20 -4" stroke="#745945" strokeWidth="3.1"/>
            <path d="M147 39 l6 -4 M151 41 l6 -4 M190 33 l6 -4 M195 34 l5 -4" stroke="#d2926d" strokeWidth="2.8"/>
          </svg>
        </span>
      </span>
    </button>
  </div>
}
