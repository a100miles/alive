import { describe, expect, it } from 'vitest'
import { advanceDisc, discWheelGoal } from './discMotion'
import { discPose } from './referenceMotion'

describe('disc inertia', () => {
  it('settles on the same curve at 60 and 120 Hz', () => {
    const run = (hz: number) => {
      const state = { position: 0, goal: 1, velocity: 0 }
      for (let i = 0; i < hz / 4; i++) advanceDisc(state, 1 / hz, false)
      return state
    }
    expect(run(60).position).toBeCloseTo(.864, 3)
    expect(run(60).position).toBeCloseTo(run(120).position, 8)
    expect(run(60).velocity).toBeCloseTo(run(120).velocity, 8)
  })

  it('carries velocity across fast wheel impulses and brakes before reversing', () => {
    const state = { position: 0, goal: 1, velocity: 0 }
    advanceDisc(state, .08, false)
    const before = state.velocity
    state.goal = discWheelGoal(100, state.goal, state.position, 600)
    advanceDisc(state, .04, false)
    expect(state.velocity).toBeGreaterThan(before)
    state.goal = discWheelGoal(-100, state.goal, state.position, 600)
    expect(state.goal).toBe(0)
    advanceDisc(state, .01, false)
    expect(state.velocity).toBeGreaterThan(0)
    advanceDisc(state, .1, false)
    expect(state.velocity).toBeLessThan(0)
    expect(discPose(0, 1440, 900, state.velocity).rotationY).toBeLessThan(-24)
    for (let i = 0; i < 60; i++) advanceDisc(state, 1 / 60, false)
    expect(state).toEqual({ position: 0, goal: 0, velocity: 0 })
  })

  it('preserves fractional trackpad movement without forcing a minimum jump', () => {
    const partial = discWheelGoal(6, 1, 1, 600)
    expect(partial).toBeGreaterThan(1)
    expect(partial).toBeLessThan(1.05)
    expect(discWheelGoal(-6, partial, 1, 600)).toBeCloseTo(1)
  })
})
