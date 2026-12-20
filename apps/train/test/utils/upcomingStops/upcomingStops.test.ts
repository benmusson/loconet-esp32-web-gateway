import { describe, expect, it } from 'vitest'

import { train, trainConfig } from '../../../../common/test/fixtures'
import upcomingStops from '../../../src/utils/upcomingStops'

const config = trainConfig()
const trips = (average: number | null) =>
  config.zones.map(() => ({
    entered_ms: null,
    last_trip_ms: null,
    average_trip_ms: average,
  }))

describe('upcomingStops', () => {
  it('adds up the average trips and the waits at stations on the way', () => {
    const stops = upcomingStops(
      train({ state: 'running', zone: 2, zones: trips(10_000) }),
      config
    )
    expect(stops.map((stop) => stop.zone)).toEqual([3, 4, 5, 6])
    expect(stops.map((stop) => stop.inMs)).toEqual([
      10_000, 20_000, 50_000, 60_000,
    ])
    expect(stops.find((stop) => stop.next)?.zone).toBe(4)
  })
  it('counts what is left of the current wait', () => {
    const [first] = upcomingStops(
      train({
        state: 'dwelling',
        zone: 1,
        departs_in_ms: 5_000,
        zones: trips(10_000),
      }),
      config
    )
    expect(first.inMs).toBe(15_000)
  })
  it('wraps round the loop and leaves out times it cannot know', () => {
    const stops = upcomingStops(
      train({ state: 'running', zone: 8, zones: trips(null) }),
      config,
      3
    )
    expect(stops.map((stop) => stop.zone)).toEqual([1, 2, 3])
    expect(stops.every((stop) => stop.inMs === null)).toBe(true)
  })
  it('lists nothing while the train is lost', () => {
    expect(upcomingStops(train({ zone: null }), config)).toEqual([])
  })
})
