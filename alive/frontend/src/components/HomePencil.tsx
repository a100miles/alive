import { useId, type CSSProperties } from 'react'
import { PencilMarks } from './PencilMarks'
import './home-pencil.css'

// Both the clipping mask and the pencil line follow this continuous path.
// Cubics approach each crest and each stretch of flat ground horizontally.
const hills = [
  { cx: 88, width: 244, rise: 22 },
  { cx: 389, width: 286, rise: 30 },
  { cx: 670, width: 244, rise: 17 },
  { cx: 1040, width: 342, rise: 36 },
]
const baseline = 46
const ridge = `M-40 ${baseline} ` + hills.map(({ cx, width, rise }) => {
  const half = width / 2
  const y = baseline - rise
  return `H${cx - half} c${half * .46} 0 ${half * .52} -${rise} ${half} -${rise}
    C${cx + half * .48} ${y} ${cx + half * .54} ${baseline} ${cx + half} ${baseline}`
}).join(' ') + ' H1240'
const viewBox = '0 0 1200 64'
const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" preserveAspectRatio="none"><path d="${ridge} V65 H-40Z"/></svg>`
const horizon = { '--ridge': `url("data:image/svg+xml,${encodeURIComponent(mask)}")` } as CSSProperties

// Only plant on the flat or at a known crest, so resizing never lifts a root.
function rootAt(x: number): CSSProperties {
  const rise = hills.find(hill => hill.cx === x)?.rise ?? 0
  return { left: `${x / 1200 * 100}%`, top: `${(baseline - rise) / 64 * 100}%` }
}

const daisy = 'M28 10 C25 -2 39 0 38 13 C47 2 56 13 44 20 C60 20 53 34 42 29 C48 42 32 46 30 32 C21 45 11 35 20 26 C4 28 6 13 20 16 C10 6 22 0 28 10Z'
const poppy = 'M30 34 C15 34 7 21 9 12 Q17 11 23 17 L28 3 Q34 7 39 16 Q46 8 52 10 C55 23 46 36 30 34Z'
const pansy = 'M27 14 C20 -1 42 -2 37 16 C51 0 61 20 42 23 C58 32 43 45 33 31 C30 47 10 39 22 27 C3 34 0 13 20 19 Q14 11 19 9 Q23 8 27 14Z'
const flowers = [
  { x: 88, height: .42, lean: -9, head: daisy, light: '#fb765b', dark: '#bd3425' },
  { x: 213, height: .35, lean: 8, head: poppy, light: '#faaf27', dark: '#d76d19' },
  { x: 389, height: .47, lean: 5, head: pansy, light: '#9393ee', dark: '#5543aa' },
  { x: 670, height: .39, lean: -7, head: daisy, light: '#f7c834', dark: '#d78418' },
  { x: 818, height: .44, lean: 9, head: poppy, light: '#f35a6c', dark: '#bb254c' },
]

function Flower({ flower }: { flower: typeof flowers[number] }) {
  const id = useId()
  const { x, height, lean, head, light, dark } = flower
  return <svg className="pencil-flower" viewBox="0 0 60 90" focusable="false"
    style={{ ...rootAt(x), height: `calc(var(--tree-height) * ${height})`, rotate: `${lean}deg` }}>
    <PencilMarks id={id} seed={x} scale={.48}/>
    <g stroke="var(--grass)" strokeWidth="3.3" fill="none">
      <path d={lean < 0 ? 'M30 89 Q34 70 29 52 L31 24 M32 85 Q34 63 30 40' : 'M30 90 Q24 72 31 56 L32 25 M28 80 Q25 74 31 51'}/>
      <g transform={x % 3 === 0 ? 'translate(60 4) scale(-1 1)' : undefined}>
        <path d="M30 69 Q12 73 5 52 Q22 50 30 69 M30 57 Q34 42 55 40 Q52 56 30 57" fill="#83b542"/>
        <path d="M30 69 Q12 73 5 52 Q22 50 30 69 M30 57 Q34 42 55 40 Q52 56 30 57" fill={`url(#${id})`} stroke="none"/>
        <path d="M14 58 L29 69 M30 57 L46 47 M18 61 l-1 -5 M40 51 l7 1" strokeWidth="1.7"/>
      </g>
    </g>
    <path d={head} fill={light} stroke={dark} strokeWidth="3.4"/>
    <path d={head} fill={`url(#${id})`} stroke={dark} strokeWidth="1.1" transform="translate(-1.2 1.3)"/>
    <path d={head === poppy ? 'M15 16 l4 7 -1 -5 8 10 M29 9 l-1 7 M45 14 l-5 9' : 'M16 19 l6 2 -7 2 M35 10 l-3 7 M40 22 l7 -1 M25 29 l-3 5'}
      stroke="#fff5ce" opacity=".76" strokeWidth="1.4"/>
    {head === poppy
      ? <path d="M13 17 Q18 31 32 31 Q46 30 48 17 M24 20 l5 8 6 -11" stroke={dark} strokeWidth="2.4" opacity=".75"/>
      : <path d="M22 21 Q21 14 31 14 Q39 13 38 22 Q36 30 28 28 Q21 27 22 21Z M25 21 l7 -4 -5 8 8 -5"
          stroke="#af6125" fill="#ffe164" strokeWidth="2.1"/>}
  </svg>
}

const crown = 'M37 99 C16 101 10 90 15 77 C-3 69 4 43 21 40 Q17 17 45 20 C49 -1 77 0 85 12 Q109 0 117 28 C139 27 146 46 133 59 C154 80 130 97 118 91 C111 111 92 109 78 103 Q56 116 37 99Z'
const apples = [[29, 57], [58, 29], [98, 39], [58, 78], [116, 73]]

function AppleTree() {
  const id = useId()
  return <svg className="pencil-tree" viewBox="0 0 148 168" style={rootAt(1040)} focusable="false">
    <PencilMarks id={id} seed={5} scale={.87}/>
    <path d={crown} fill="#69a83d" stroke="#285e2f" strokeWidth="3.4"/>
    <path d="M15 76 Q19 82 36 76 Q45 98 67 86 Q83 99 94 86 Q112 93 126 78 L139 68 C142 89 130 93 117 90 Q106 111 79 102 Q57 115 38 97 Q14 101 15 76"
      fill="#408338"/>
    <path d={crown} fill={`url(#${id})`} stroke="#347a32" strokeWidth="1.6" transform="translate(-1.8 1.6)"/>
    <path d="M17 48 l-6 10 10 -14 -7 17 M30 34 l9 -9 -7 11 10 -8 M66 14 l7 -4 -12 9 M93 21 l12 4 -8 -6 10 4 M120 39 l7 10 -2 -9 M94 86 l12 -5 -8 7"
      stroke="#ebef90" strokeWidth="2" opacity=".74"/>
    <path d="M23 42 Q23 21 44 23 M49 19 Q59 -1 83 15 M118 32 Q144 32 132 57 M35 87 q-6 1 -9 -5 M88 68 q3 -8 12 -6 M62 46 q-12 1 -12 9 M79 27 l6 -5 M107 55 l6 -6"
      fill="none" stroke="#377131" strokeWidth="2.5"/>
    <path d="M54 166 Q68 148 67 108 L42 76 Q59 83 72 97 L74 54 Q80 68 81 93 L108 69 Q99 89 85 102 Q81 142 94 164 L76 161 L65 166Z"
      fill="#b3723d" stroke="#62381f" strokeWidth="3"/>
    <path d="M54 166 Q68 148 67 108 L42 76 Q59 83 72 97 L74 54 Q80 68 81 93 L108 69 Q99 89 85 102 Q81 142 94 164 L76 161 L65 166Z" fill={`url(#${id})`}/>
    <path d="M59 163 Q74 145 70 105 L49 82 M79 81 Q76 96 78 111 L82 153 M84 100 L100 80 M68 157 l4 -22 M85 153 l-2 -21"
      fill="none" stroke="#804420" strokeWidth="2.1"/>
    <path d="M74 115 Q82 110 80 122 Q75 129 73 120 L76 118" stroke="#65361e" strokeWidth="1.8" fill="#91512c"/>
    {apples.map(([x, y], i) => <g key={x + y} transform={`translate(${x} ${y}) rotate(${i % 2 ? -18 : 14}) scale(${.86 + i % 3 * .12})`}>
      <path d="M0 -5 l3 -8" stroke="#52341e" strokeWidth="2.2"/>
      <path d="M0 -6 C-11 -12 -11 7 -3 8 Q9 11 8 -2 Q6 -9 0 -6Z" stroke="#ac3021" strokeWidth="2" fill="#ee5130"/>
      <path d="M-6 1 l5 -5 -3 6 M-1 6 l6 -8 -2 6" stroke="#ffb875" strokeWidth="1.6"/>
    </g>)}
  </svg>
}

export function HomePencil() {
  return <div className="pencil-ground" aria-hidden="true" style={horizon}>
    <div className="pencil-soil pencil-field"/>
    <div className="pencil-meadow">
      <svg className="pencil-grass" viewBox={viewBox} preserveAspectRatio="none" focusable="false">
        <g stroke="var(--grass)" fill="none">
          <path d={ridge} strokeWidth="2.6" vectorEffect="non-scaling-stroke"/>
          <path d={ridge} transform="translate(-2 -.7)" strokeWidth="1.4" opacity=".76" vectorEffect="non-scaling-stroke"/>
        </g>
      </svg>
      {[236, 540, 851].map((x, i) => <svg key={x} className="pencil-tuft" style={rootAt(x)} viewBox="0 0 40 20" focusable="false">
        <path d={i === 1 ? 'M3 12 l8 6 -2 -12 M19 18 q-1 -10 4 -16 M22 18 q6 -9 13 -10'
          : 'M3 9 q9 2 11 9 L12 3 M16 18 Q19 8 26 6 M31 18 l5 -5'} strokeWidth="2.6"/>
      </svg>)}
      {flowers.map(flower => <Flower key={flower.x} flower={flower}/>)}
      <AppleTree/>
    </div>
  </div>
}
