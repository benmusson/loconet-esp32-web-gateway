import { describe, expect, it } from 'vitest'
import trainActions from '../../../src/utils/trainActions'

describe('trainActions', () => {
  it('offers only Start when stopped', () => {
    expect(
      trainActions({ state: 'stopped', mode: 'attract', finishing: false })
    ).toEqual({ start: true, park: false, stop: false })
  })
  it('offers Park and Stop while attract mode runs', () => {
    expect(
      trainActions({ state: 'running', mode: 'attract', finishing: false })
    ).toEqual({ start: false, park: true, stop: true })
  })
  it('offers only Stop while parking or driven by hand', () => {
    expect(
      trainActions({ state: 'running', mode: 'attract', finishing: true })
    ).toEqual({ start: false, park: false, stop: true })
    expect(
      trainActions({ state: 'running', mode: 'manual', finishing: false })
    ).toEqual({ start: false, park: false, stop: true })
  })
  it('offers Start and Stop when stalled', () => {
    expect(
      trainActions({ state: 'stalled', mode: 'attract', finishing: false })
    ).toEqual({ start: true, park: false, stop: true })
  })
})
