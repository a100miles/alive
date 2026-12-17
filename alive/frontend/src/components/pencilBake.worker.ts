// Bakes a generated pencil sheet (see scripts/generate-pencil-field.mjs) into a
// bitmap off the main thread. The sheets have a fixed shape: <g id="pN"> groups
// of stroked <path>s, reused by thousands of <use href transform stroke opacity>.
// Drawing them with Path2D on an OffscreenCanvas matches the SVG rendering.

type Stroke = { path: Path2D; width: number; opacity: number; dx: number; dy: number; dash: number[] }
export type BakeRequest = { url: string; scale: number }
export type BakeResponse = { blob: Blob } | { error: string }

const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]
const numbers = (value = '') => value.trim().split(/[\s,]+/).filter(Boolean).map(Number)

function parseGroups(svg: string) {
  const groups = new Map<string, Stroke[]>()
  for (const [, id, body] of svg.matchAll(/<g id="([^"]+)">([\s\S]*?)<\/g>/g)) {
    groups.set(id, [...body.matchAll(/<path [^>]*>/g)].map(([tag]) => {
      const [dx = 0, dy = 0] = numbers(attribute(tag, 'transform')?.match(/translate\(([^)]*)\)/)?.[1])
      return {
        path: new Path2D(attribute(tag, 'd') ?? ''),
        width: Number(attribute(tag, 'stroke-width') ?? 1),
        opacity: Number(attribute(tag, 'opacity') ?? 1),
        dx, dy,
        dash: numbers(attribute(tag, 'stroke-dasharray')),
      }
    }))
  }
  return groups
}

async function bake({ url, scale }: BakeRequest) {
  const svg = await (await fetch(url)).text()
  const root = svg.match(/<svg [^>]*>/)?.[0] ?? ''
  const width = Number(attribute(root, 'width')), height = Number(attribute(root, 'height'))
  if (!width || !height) throw new Error('Unknown sheet size')
  const groups = parseGroups(svg)
  const canvas = new OffscreenCanvas(Math.round(width * scale), Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No 2D canvas')
  context.scale(scale, scale)
  context.lineCap = 'round'
  context.lineJoin = 'round'
  for (const [tag] of svg.matchAll(/<use [^>]*>/g)) {
    const strokes = groups.get((attribute(tag, 'href') ?? '').slice(1))
    if (!strokes) continue
    const transform = attribute(tag, 'transform') ?? ''
    const [x = 0, y = 0] = numbers(transform.match(/translate\(([^)]*)\)/)?.[1])
    const [angle = 0] = numbers(transform.match(/rotate\(([^)]*)\)/)?.[1])
    const [sx = 1, sy = sx] = numbers(transform.match(/scale\(([^)]*)\)/)?.[1])
    const opacity = Number(attribute(tag, 'opacity') ?? 1)
    context.save()
    context.translate(x, y)
    context.rotate(angle * Math.PI / 180)
    context.scale(sx, sy)
    context.strokeStyle = attribute(tag, 'stroke') ?? '#000'
    for (const stroke of strokes) {
      context.save()
      context.translate(stroke.dx, stroke.dy)
      context.globalAlpha = opacity * stroke.opacity
      context.lineWidth = stroke.width
      context.setLineDash(stroke.dash)
      context.stroke(stroke.path)
      context.restore()
    }
    context.restore()
  }
  return canvas.convertToBlob({ type: 'image/webp', quality: .9 })
}

const scope = self as unknown as { postMessage(message: BakeResponse): void; addEventListener(type: 'message', listener: (event: MessageEvent<BakeRequest>) => void): void }
scope.addEventListener('message', event => {
  bake(event.data).then(blob => scope.postMessage({ blob }), (error: unknown) => scope.postMessage({ error: String(error) }))
})
