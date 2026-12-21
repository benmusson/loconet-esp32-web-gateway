/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import paletteCommands from '../../../../../src/features/palette/utils/paletteCommands'

const pages = [
  { id: 'throttles', label: 'Throttles' },
  { id: 'monitor', label: 'Monitor' },
]

function labels(query: string) {
  return paletteCommands(query, pages).map((command) => command.label)
}

describe('paletteCommands', () => {
  it('offers every page and action for an empty query', () => {
    expect(labels('')).toContain('Go to Monitor')
    expect(labels('')).toContain('Stop all locos')
  })
  it('offers to drive a loco or set a switch for a bare address', () => {
    expect(labels('12')).toEqual([
      'Drive loco 12',
      'Throw switch 12',
      'Close switch 12',
    ])
  })
  it('only drives for addresses beyond the switch range', () => {
    expect(labels('3000')).toEqual(['Drive loco 3000'])
  })
  it('understands throw, close and drive', () => {
    expect(paletteCommands('throw 12', pages)[0].action).toEqual({
      kind: 'switch',
      address: 12,
      direction: 'thrown',
    })
    expect(labels('c 7')[0]).toBe('Close switch 7')
    expect(labels('drive 3')).toEqual(['Drive loco 3'])
  })
  it('matches pages and actions by words', () => {
    expect(labels('mon')).toEqual(['Go to Monitor'])
    expect(labels('train finish')).toEqual(['Finish at the next station'])
    expect(labels('reverse')).toEqual(['Reverse the Christmas Train'])
  })
})

describe('paletteCommands for locos', () => {
  it('lists driven, train and recent locos first when nothing is typed', () => {
    const commands = paletteCommands('', pages, {
      driven: [3],
      trainLoco: 2,
      recent: [7, 3, 2],
    })
    expect(commands.slice(0, 3).map((command) => command.label)).toEqual([
      'Release loco 3',
      'Drive loco 2',
      'Drive loco 7',
    ])
  })
  it('leaves out commands that would change nothing', () => {
    const shown = labels('')
    expect(shown).toContain('Track power on')
    const commands = paletteCommands('', pages, {
      power: 'on',
      train: { start: false, finish: true, stop: true },
    }).map((command) => command.label)
    expect(commands).not.toContain('Track power on')
    expect(commands).not.toContain('Start the Christmas Train')
    expect(commands).toContain('Reverse the Christmas Train')
    expect(commands).toContain('Track power off')
  })
  it('switches a function and releases a loco', () => {
    expect(paletteCommands('f0 3', pages)[0].action).toEqual({
      kind: 'function',
      address: 3,
      number: 0,
    })
    expect(paletteCommands('release 3', pages)[0].action).toEqual({
      kind: 'release',
      address: 3,
    })
  })
  it('ignores functions past F28', () => {
    expect(labels('f29 3')).toEqual([])
  })
})

describe('paletteCommands page shortcuts', () => {
  it('does not offer a page for a bare number', () => {
    const many = [
      { id: 'overview', label: 'Overview' },
      { id: 'throttles', label: 'Throttles' },
      { id: 'train', label: 'Train' },
    ]
    expect(
      paletteCommands('3', many).map((command) => command.action.kind)
    ).not.toContain('page')
  })
  it('runs release for release 3, not a switch', () => {
    expect(paletteCommands('release 3', pages)[0].action.kind).toBe('release')
  })
})
