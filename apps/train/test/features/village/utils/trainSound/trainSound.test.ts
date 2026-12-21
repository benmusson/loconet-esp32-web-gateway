/* SPDX-License-Identifier: GPL-3.0-or-later */
import { train, trainConfig } from '@loconet-web-gateway/common/fixtures'
import { describe, expect, it } from 'vitest'
import trainSound from '../../../../../src/features/village/utils/trainSound'

function holding(...numbers: number[]) {
  const functions = Array.from({ length: 29 }, (_, number) =>
    numbers.includes(number)
  )
  return train({ functions })
}

const config = trainConfig()
config.train.functions = [
  { number: 1, label: 'Bell', momentary: true, lights: false },
  { number: 2, label: 'Whistle', momentary: true, lights: false },
  { number: 3, label: 'Coupler', momentary: true, lights: false },
  { number: 4, label: 'Smoke', momentary: false, lights: false },
]

describe('trainSound', () => {
  it('is null when no hold button is pressed', () => {
    expect(trainSound(holding(0, 4), config)).toBeNull()
  })
  it('rings for a bell and puffs steam for a whistle', () => {
    expect(trainSound(holding(1), config)).toBe('bell')
    expect(trainSound(holding(2), config)).toBe('whistle')
  })
  it('prefers the bell when both are held', () => {
    expect(trainSound(holding(1, 2), config)).toBe('bell')
  })
  it('puffs for other hold buttons', () => {
    expect(trainSound(holding(3), config)).toBe('puff')
  })
})
