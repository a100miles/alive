import { usePencilColour } from './pencilTextures'

// Pick a different part of the sheet for each shape. The sheet is larger
// than the whole illustration, even after rotation.
export function PencilMarks({ id, seed, scale = 1 }: { id: string; seed: number; scale?: number }) {
  const colour = usePencilColour()
  const size = 440 * scale
  const x = -(18 + (seed * 23) % 103) * scale
  const y = -(19 + (seed * 47) % 109) * scale
  return <defs>
    <pattern id={id} x={x} y={y} width={size} height={size}
      patternUnits="userSpaceOnUse" viewBox="0 0 440 440">
      <image href={colour} width="440" height="440" transform={`rotate(${seed % 4 * 90} 220 220)`}/>
    </pattern>
  </defs>
}
