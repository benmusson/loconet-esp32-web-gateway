import { describe, expect, it } from 'vitest'
import { trainConfig } from '../../../../common/test/fixtures'
import parkingStation from '../../../src/utils/parkingStation'

const config = trainConfig()

describe('parkingStation', () => {
  it('parks at the station the train is arriving at or waiting at', () => {
    expect(parkingStation(config, { zone: 4, state: 'approaching' })).toBe(4)
    expect(parkingStation(config, { zone: 1, state: 'dwelling' })).toBe(1)
  })
  it('otherwise parks at the next station', () => {
    expect(parkingStation(config, { zone: 2, state: 'running' })).toBe(4)
    expect(parkingStation(config, { zone: 4, state: 'running' })).toBe(1)
  })
  it('is null without a position', () => {
    expect(parkingStation(config, { zone: null, state: 'locating' })).toBeNull()
  })
})
