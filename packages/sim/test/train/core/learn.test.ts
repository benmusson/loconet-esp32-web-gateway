/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import {
  createLearn,
  learnActive,
  learnSensor,
  learnView,
} from '../../../src/train/core/index.ts'

const SECTION_MS = 5000

function lap(addresses: number[], start = 0) {
  const learn = createLearn()
  Object.assign(learn, { state: 'warming', silence_ms: 30_000 })
  let now = start
  let previous: number | null = null
  const ended = addresses.map((address) => {
    now += SECTION_MS
    const done = learnSensor(learn, address, true, now)
    if (previous !== null) learnSensor(learn, previous, false, now + 500)
    previous = address
    return done
  })
  return { learn, ended }
}

describe('learnSensor', () => {
  it('records the second lap of two', () => {
    const { learn, ended } = lap([11, 12, 13, 11, 12, 13, 11])
    expect(ended).toEqual([false, false, false, false, false, false, true])
    expect(learnActive(learn)).toBe(false)
    expect(learnView(learn)).toEqual({
      state: 'done',
      problem: null,
      seen: 3,
      lap_ms: 3 * SECTION_MS,
      sections: [
        { address: 11, entered_ms: 0, cleared_ms: SECTION_MS + 500 },
        {
          address: 12,
          entered_ms: SECTION_MS,
          cleared_ms: 2 * SECTION_MS + 500,
        },
        {
          address: 13,
          entered_ms: 2 * SECTION_MS,
          cleared_ms: 3 * SECTION_MS + 500,
        },
      ],
    })
  })
  it('counts repeated reports of one section once', () => {
    const { learn } = lap([11, 11, 12, 12, 13, 11, 12])
    expect(learn.state).toBe('measuring')
    expect(learn.sections.map(({ address }) => address)).toEqual([11, 12])
  })
  it('gives up after more sections than it records', () => {
    const many = Array.from({ length: 40 }, (_, index) => index + 2)
    const { learn } = lap([1, 2, 1, ...many])
    expect(learn).toMatchObject({ state: 'failed', problem: 'too_many' })
  })
})
