/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import coordinate, {
  coordinateText,
} from '../../../../../src/features/lights/utils/coordinate'

const LATITUDE = { min: -9000, max: 9000 }

describe('coordinate', () => {
  it('reads degrees into hundredths', () => {
    expect(coordinate(' 43.156 ', LATITUDE)).toBe(4316)
    expect(coordinate('-0.5', LATITUDE)).toBe(-50)
  })
  it('refuses what is not a number in range', () => {
    expect(coordinate('91', LATITUDE)).toBeNull()
    expect(coordinate('north', LATITUDE)).toBeNull()
    expect(coordinate('', LATITUDE)).toBeNull()
  })
  it('writes hundredths as degrees', () => {
    expect(coordinateText(-7761)).toBe('-77.61')
  })
})
