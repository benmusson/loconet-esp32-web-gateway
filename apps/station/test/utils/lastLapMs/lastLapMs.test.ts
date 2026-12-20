import { describe, expect, it } from 'vitest'
import lastLapMs from '../../../src/utils/lastLapMs'

const laps = [{ start: 0, duration: 30_000 }]

describe('lastLapMs', () => {
  it('prefers the lap the gateway measured', () => {
    expect(lastLapMs({ last_lap_ms: 28_000 }, laps)).toBe(28_000)
  })
  it('falls back to the lap timed in the page', () => {
    expect(lastLapMs({ last_lap_ms: null }, laps)).toBe(30_000)
    expect(lastLapMs({ last_lap_ms: null }, [])).toBeNull()
  })
})
