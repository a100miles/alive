import { useId } from 'react'
import { PencilMarks } from './PencilMarks'

// Each flower leaves its centre uncoloured for the original contact icon.
const blossoms = [
  {
    fill: '#fa7866', edge: '#ba3a2b', tilt: -9,
    petals: 'M29 18 C28 1 46 0 51 13 C60 -5 79 7 72 19 C89 11 98 33 83 40 C105 51 88 71 75 64 C80 83 60 87 53 72 C42 91 24 79 29 65 C10 74 3 55 17 45 C-2 35 10 14 29 18Z',
  },
  {
    fill: '#f9c134', edge: '#c87a14', tilt: 7,
    petals: 'M14 41 Q2 18 23 22 Q15 5 36 14 Q48 -7 57 14 Q78 -1 74 20 Q99 18 84 39 Q103 55 82 58 Q89 78 68 70 Q59 91 46 74 Q24 90 27 68 Q5 73 15 56 Q-1 51 14 41Z',
  },
  {
    fill: '#a59ae9', edge: '#5845a9', tilt: -4,
    petals: 'M21 30 Q10 6 37 15 C41 -3 65 0 64 19 C81 3 98 27 82 36 C102 40 99 62 76 60 C82 80 59 87 51 71 C33 92 18 77 24 62 C2 68 0 57 16 45 Q0 31 21 30Z',
  },
  {
    fill: '#ee89b1', edge: '#b33568', tilt: 11,
    petals: 'M17 40 C0 23 19 7 33 19 Q44 -6 57 13 Q86 4 76 25 Q100 15 86 44 Q100 68 76 62 Q77 85 55 72 Q36 92 27 68 Q0 70 17 51 Q5 48 17 40Z',
  },
]
const centre = 'M27 42 Q27 20 49 19 C62 17 74 30 73 41 Q75 65 53 65 C39 67 25 57 27 42Z'
const leaves = 'M50 108 Q25 108 14 87 Q36 83 50 108 M49 101 Q61 78 84 82 Q78 103 49 101'

export function ContactFlower({ index }: { index: number }) {
  const id = useId()
  const { fill, edge, tilt, petals } = blossoms[index % blossoms.length]
  const bend = 50 + tilt
  return <svg className="contact-flower" viewBox="0 0 100 140" fill="none" aria-hidden="true" focusable="false"
    strokeLinecap="round" strokeLinejoin="round">
    <PencilMarks id={id} seed={index + 7} scale={.62}/>
    <g stroke="var(--leaf-line)" strokeWidth="2.7">
      <path d={`M50 63 Q${bend} 97 50 126 M48 123 Q${bend + 1} 101 50 77`}/>
      <g transform={`translate(${tilt / 2} ${index % 2 * 6}) rotate(${-tilt} 50 100)`}>
        <path d={leaves} fill="#89b840"/>
        <path d={leaves} fill={`url(#${id})`} stroke="none"/>
        <path d="M21 91 l26 16 M27 94 l4 6 M48 102 l28 -15 M64 93 l7 1" strokeWidth="1.65"/>
      </g>
      <path d={index % 2 ? 'M0 129 Q28 131 40 127 T100 129 M25 131 l38 -4 M64 125 l7 -7'
        : 'M0 129 Q26 121 51 126 T100 129 M9 131 Q24 126 58 128 M34 124 l-4 -6'} strokeWidth="2.1"/>
    </g>
    <g transform={`rotate(${tilt} 50 42)`}>
      <path d={petals} fill={fill} stroke={edge} strokeWidth="2.8"/>
      <path d={petals} fill={`url(#${id})`} stroke={edge} strokeWidth="1.2" transform="translate(1 -1)"/>
      <path d="M18 33 l7 -4 -5 8 M40 15 l5 -5 -2 6 M61 18 l7 -6 M76 33 l6 -6 -1 5 M70 65 l-3 -5 M37 69 l2 -5"
        stroke="#fff5c3" strokeWidth="2.2" opacity=".85"/>
      <path d={centre} fill="var(--paper)" stroke={edge} strokeWidth="2.2"/>
      <path d="M29 38 Q32 17 53 20 M72 47 Q67 68 47 63" stroke={edge} strokeWidth="1.2"/>
    </g>
  </svg>
}
