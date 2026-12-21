/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import {
  memberName,
  pascalCase,
  snakeCase,
  upperCase,
} from '../../../src/utils/cNames'

describe('cNames', () => {
  it('converts between cases', () => {
    expect(snakeCase('TrainZoneStats')).toBe('train_zone_stats')
    expect(pascalCase('access_point')).toBe('AccessPoint')
    expect(upperCase('28_trinary')).toBe('28_TRINARY')
  })
  it('keeps members clear of C keywords', () => {
    expect(memberName('switch')).toBe('switch_')
    expect(memberName('state')).toBe('state')
  })
})
