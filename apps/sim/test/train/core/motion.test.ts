/* SPDX-License-Identifier: GPL-3.0-or-later */

import { describe, expect, it } from 'vitest'

import { locate, run } from '../../../src/train/core/index.ts'
import { trainAt } from './trainAt.ts'

describe('stall deadlines', () => {
  it('gives a zone its timeout at regular speed or faster', () => {
    const train = trainAt(3)
    run(train, 60, 0)
    expect(train.deadline_ms).toBe(30_000)
  })

  it('scales the timeout up for slower speeds', () => {
    const train = trainAt(3)
    run(train, 20, 0)
    expect(train.deadline_ms).toBe(60_000)
  })

  it('gives a whole lap while looking for the train', () => {
    const train = trainAt(3)
    train.zone = null
    locate(train, 40, 0)
    expect(train.deadline_ms).toBe(8 * 30_000)
  })
})
