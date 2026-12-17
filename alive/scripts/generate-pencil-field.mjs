// node scripts/generate-pencil-field.mjs
// All the coloured surfaces are native SVG/CSS. The field uses a single sheet,
// never a grid of tiles. A seed keeps the same drawing across reloads.
import { writeFileSync } from 'node:fs'

let seed = 91573
function random() {
  seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
  return seed / 4294967296
}
const between = (min, max) => min + (max - min) * random()
const n = value => +value.toFixed(1)
const pick = (a, b) => random() < .5 ? a : b

function save(name, w, h, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
${body}
</svg>\n`
  writeFileSync(new URL(`../frontend/src/components/pencil-${name}.svg`, import.meta.url), svg)
}

// A hand turns back before the end of each pass, sometimes retracing a line
// or wandering into the next one. Each bundle has a different bend and pitch.
function passes(count, length, pitch) {
  const bow = between(-.12, .12) * length
  let d = '', y = 0
  const slant = between(-1.3, 1.3)
  for (let i = 0; i < count; i++) {
    const reach = length * between(.26, .63)
    const from = slant * y + (i % 2 ? reach : -reach)
    const to = slant * y + length * between(.26, .64) * (i % 2 ? -1 : 1)
    const drift = between(-2, 2)
    d += `${!i || random() < .48 ? 'M' : 'L'}${n(from)} ${n(y)}q${n((to - from) * between(.28, .72))} ${n(bow + between(-2, 2))} ${n(to - from)} ${n(drift)}`
    y += pitch * between(.28, 1.5)
  }
  return d
}

function sheet(name, w, h, count) {
  const gap = name === 'gaps'
  const small = name === 'colour'
  const definitions = Array.from({ length: 53 }, (_, i) => {
    const rows = gap ? between(1, 5) : between(5, 17)
    const d = passes(Math.floor(rows), gap ? between(6, 27) : between(38, 104), gap ? 1.35 : 2.16)
    const weight = gap ? between(.48, 1.26) : between(.68, 1.88)
    return `<g id="p${i}">
<path d="${d}" stroke-width="${n(weight)}"/>
<path d="${d}" transform="translate(-1.2 1.25)" stroke-width=".56" opacity=".72" stroke-dasharray="11 .7 4 1 17 1.5"/>
</g>`
  })
  const marks = []
  for (let i = 0; i < count; i++) {
    const x = between(-50, w + 50), y = between(-50, h + 50)
    // Broad changes of direction as the hand moves across the page.
    const angle = -28 + 32 * Math.sin(x / 141 + y / 98) + 25 * Math.cos(y / 82 - x / 132)
    const heading = angle + between(-23, 23) + (random() < .14 ? pick(71, -68) : 0)
    const scale = small ? between(.28, .71) : between(.45, 1.55)
    const white = gap || random() < .47
    const pressure = gap ? between(.25, .86) : small ? between(.07, white ? .57 : .14) : between(.046, white ? .134 : .20)
    const stamp = Math.floor(random() * definitions.length)
    const transform = `translate(${Math.round(x)} ${Math.round(y)}) rotate(${Math.round(heading)}) scale(${n(scale)} ${n(scale * between(.54, 1.05))})`
    marks.push(`<use href="#p${stamp}" transform="${transform}" stroke="${white ? '#fff' : '#261e17'}" opacity="${pressure.toFixed(2)}"/>`)
  }
  save(name, w, h, `<defs>${definitions.join('\n')}</defs>\n${marks.join('\n')}`)
}

sheet('field', 2800, 1300, 4150)
sheet('gaps', 2800, 1300, 1510)
sheet('colour', 440, 440, 720)

// Paper tooth breaks up even the edges of the pencil, including fine outlines.
// The filter is cached as a static image, never applied to the moving scene.
save('tooth', 199, 193, `<filter id="grain" filterUnits="userSpaceOnUse" x="0" y="0" width="199" height="193">
<feTurbulence type="fractalNoise" baseFrequency=".61" numOctaves="3" seed="19" stitchTiles="stitch"/>
<feColorMatrix type="luminanceToAlpha"/>
<feComponentTransfer><feFuncA type="table" tableValues=".04 .14 .44 .85 .98 1 1 1 1"/></feComponentTransfer>
</filter><rect width="199" height="193" filter="url(#grain)"/>`)
