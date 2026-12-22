/* SPDX-License-Identifier: GPL-3.0-or-later */
import { matchRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'

import { routes } from '../../../../src/features/shell/routes'

function matched(path: string) {
  return matchRoutes(routes, path)?.map(({ route }) => route.id ?? route.path)
}

describe('routes', () => {
  it('opens home at the root', () => {
    expect(matched('/')).toEqual(['app', 'home'])
  })
  it('nests every settings page under the settings', () => {
    expect(matched('/settings')).toEqual(['app', 'settings', 'settings-root'])
    expect(matched('/settings/timetable')).toEqual([
      'app',
      'settings',
      'timetable',
    ])
    expect(matched('/settings/clock')).toEqual(['app', 'settings', 'clock'])
    expect(matched('/settings/lap')).toEqual(['app', 'settings', 'lap'])
    expect(matched('/settings/places/2')).toEqual(['app', 'settings', 'place'])
    expect(matched('/settings/buttons/1')).toEqual([
      'app',
      'settings',
      'button',
    ])
    expect(matched('/settings/village/arrange')).toEqual([
      'app',
      'settings',
      'arrange',
    ])
    expect(matched('/settings/village/4')).toEqual([
      'app',
      'settings',
      'building',
    ])
  })
  it('has the setup', () => {
    expect(matched('/setup')).toEqual(['app', 'setup'])
  })
  it('sends unknown paths to a redirect', () => {
    expect(matched('/season')).toEqual(['app', '*'])
    expect(matched('/settings/season')).toEqual(['app', 'settings', '*'])
  })
  it('reads the number of a place or button', () => {
    const match = matchRoutes(routes, '/settings/places/3')
    expect(match?.at(-1)?.params.number).toBe('3')
  })
})
