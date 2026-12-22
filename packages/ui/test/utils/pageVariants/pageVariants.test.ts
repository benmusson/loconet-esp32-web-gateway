/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import pageVariants, { type PageChange } from '../../../src/utils/pageVariants'

type Target = Record<string, unknown>

function variant(
  motion: 'push' | 'sheet',
  name: 'enter' | 'shown' | 'exit',
  change: PageChange
): Target {
  const value = pageVariants(motion)[name]
  return (typeof value === 'function' ? value(change, {}, {}) : value) as Target
}

const forward = { back: false, reduced: false, instant: false }
const back = { back: true, reduced: false, instant: false }
const reduced = { back: false, reduced: true, instant: false }
const swiped = { back: true, reduced: false, instant: true }

describe('pageVariants', () => {
  it('pushes a page in from the right over the one it covers', () => {
    expect(variant('push', 'enter', forward)).toMatchObject({
      x: '100%',
      zIndex: 2,
    })
    expect(variant('push', 'exit', forward)).toMatchObject({
      x: '-30%',
      zIndex: 1,
    })
  })
  it('pops the page on top away to the right', () => {
    expect(variant('push', 'enter', back)).toMatchObject({
      x: '-30%',
      zIndex: 1,
    })
    expect(variant('push', 'exit', back)).toMatchObject({
      x: '100%',
      zIndex: 2,
    })
  })
  it('raises a sheet from the bottom of the screen and lowers it again', () => {
    expect(variant('sheet', 'enter', forward)).toMatchObject({ y: '100vh' })
    expect(variant('sheet', 'exit', back)).toMatchObject({ y: '100vh' })
  })
  it('fades the new page in over the old one with reduced motion', () => {
    expect(variant('push', 'enter', reduced)).toEqual({
      opacity: 0,
      zIndex: 2,
    })
    expect(variant('push', 'exit', reduced)).toMatchObject({ opacity: 1 })
    expect(variant('sheet', 'exit', reduced)).toMatchObject({ opacity: 0 })
  })
  it('rests in place', () => {
    expect(variant('push', 'shown', forward)).toMatchObject({
      x: 0,
      y: 0,
      opacity: 1,
    })
  })
  it('neither slides in nor out after the system animated a swipe back', () => {
    expect(variant('push', 'enter', swiped)).toMatchObject({ x: 0, opacity: 1 })
    expect(variant('push', 'exit', swiped)).toMatchObject({ opacity: 0 })
  })
})
