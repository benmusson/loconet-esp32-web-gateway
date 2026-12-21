/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import pathFromHash from '../../../src/utils/pathFromHash'

describe('pathFromHash', () => {
  it('splits the path into its parts', () => {
    expect(pathFromHash('#/settings/places/2')).toEqual([
      'settings',
      'places',
      '2',
    ])
    expect(pathFromHash('#settings')).toEqual(['settings'])
  })
  it('ignores the query and empty parts', () => {
    expect(pathFromHash('#/settings//timetable/?x=1')).toEqual([
      'settings',
      'timetable',
    ])
  })
  it('gives no parts for an empty hash', () => {
    expect(pathFromHash('')).toEqual([])
    expect(pathFromHash('#/')).toEqual([])
  })
})
