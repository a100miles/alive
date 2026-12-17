import { clamp } from './referenceMotion'

export interface DiscMotion {
  position: number
  velocity: number
  goal: number
}

// Exact critically damped response in disc units and seconds. Retargeting
// changes only the goal, so an interrupted glide keeps its current velocity.
export function advanceDisc(state: DiscMotion, seconds: number, dragging: boolean) {
  const frequency = dragging ? 39 : 14
  const offset = state.position - state.goal
  const slope = state.velocity + frequency * offset
  const decay = Math.exp(-frequency * seconds)
  state.position = state.goal + (offset + slope * seconds) * decay
  state.velocity = (state.velocity - frequency * slope * seconds) * decay
  if (Math.abs(state.position - state.goal) < .0003 && Math.abs(state.velocity) < .004) {
    state.position = state.goal
    state.velocity = 0
    return true
  }
  return false
}

// Mouse notches set a new destination immediately. Smaller trackpad deltas
// move it continuously until the fingers lift, including native momentum.
export function discWheelGoal(delta: number, goal: number, position: number, step: number) {
  if (Math.abs(delta) >= 80) {
    const origin = (goal - position) * delta < 0 ? position : goal
    return Math.round(origin) + Math.sign(delta)
  }
  return goal + delta / clamp(step * .52, 170, 360)
}
