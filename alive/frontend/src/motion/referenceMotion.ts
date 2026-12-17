// Original reconstruction. Bounds/curves are calibrated estimates from the
// recorded WebGL output; see docs/reference-interactions.md, not vendor source.
export const motion = { settle: 1.05, follow: .14, projectionMs: 150, portal: .8 } as const
export const modulo = (value: number, count: number) => count > 0 ? ((value % count) + count) % count : 0
export const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
export function relativeIndex(index: number, position: number, count: number) {
  if (count < 2) return 0
  return modulo(index - position + count / 2, count) - count / 2
}

// The projection depends on the diameter, not the width of an ultrawide window.
export function discLayout(width: number, height: number) {
  const portrait = width < 700 || width < height * .9
  const size = portrait ? Math.min(width * .705, height * .49) : Math.min(width * .53, height * .678)
  return { portrait, size, center: portrait ? Math.max(height * .48, 184 + size * .43) : height * .482 }
}

export function discPose(offset: number, width: number, height: number, velocity = 0) {
  const { portrait, size } = discLayout(width, height)
  const depth = clamp(offset, -3, 2)
  const behind = Math.max(0, -depth)
  const ahead = Math.max(0, depth)
  // The near side spreads further in one step than the far side. The change
  // of yaw keeps the rear disc round as it approaches the vanishing point.
  const travel = (Math.pow(1.4, depth) - 1) / .4
  const lean = Math.tanh(velocity / 6) * (portrait ? .38 : 1) / (1 + depth * depth)
  return {
    x: portrait ? depth * width * .5 : travel * size * 1.025,
    y: portrait ? Math.abs(depth) * size * .33 : size * (.325 * (1 - Math.pow(.4, behind)) - .325 * ahead),
    scale: portrait ? Math.exp(-Math.abs(depth) * .88) : Math.pow(.79, behind) * Math.pow(1.14, ahead),
    rotationX: 39 + Math.min(2, Math.abs(depth) * 2) - lean * 4,
    rotationY: -24 + Math.min(27, 15 * behind) - Math.min(25, 20 * ahead) + lean * 15,
    rotationZ: -22 + lean * 6,
    zIndex: 20 + Math.round(depth * 2),
    opacity: clamp(1 - Math.max(0, Math.abs(offset) - (portrait ? 1 : 3)), 0, 1),
  }
}

export function reelPose(offset: number, width: number, height: number) {
  const magnitude = Math.abs(offset)
  const spread = Math.sign(offset) * (1 - Math.exp(-magnitude * 1.8)) / (1 - Math.exp(-1.8))
  const turn = Math.min(magnitude, 1)
  return {
    x: -spread * width * (width < 700 ? .5 : .14),
    y: spread * height * (width < 700 ? .52 : offset < 0 ? .48 : .59),
    rotationY: -turn * 25,
    rotationZ: turn * 9,
    rotationX: -Math.sign(offset) * turn * 5,
    scale: 1 - Math.max(0, magnitude - 1) * .035,
    zIndex: 20 - Math.round(magnitude * 4),
    opacity: magnitude > 3.25 ? 0 : 1,
  }
}

export function aperturePath(progress: number, width: number, height: number) {
  const radius = Math.hypot(width / 2, height / 1.84) * 1.16 * progress
  const waviness = Math.sin(progress * Math.PI) * .08
  const points = Array.from({ length: 96 }, (_, index) => {
    const angle = index / 96 * Math.PI * 2
    const r = radius * (1 + waviness * (Math.sin(angle * 3 + progress * 3) + .5 * Math.sin(angle * 5 - progress * 2)))
    return `${index === 0 ? 'M' : 'L'}${(width / 2 + Math.cos(angle) * r).toFixed(2)},${(height / 2 + Math.sin(angle) * r * .92).toFixed(2)}`
  })
  return points.join(' ') + 'Z'
}
