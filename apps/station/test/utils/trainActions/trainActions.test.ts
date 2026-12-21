/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'
import trainActions from '../../../src/utils/trainActions'

describe('trainActions', () => {
  it('offers only Start when stopped', () => {
    expect(
      trainActions({ state: 'stopped', mode: 'timetable', finishing: false })
    ).toEqual({ start: true, finish: false, stop: false })
  })
  it('offers Finish and Stop while the timetable runs', () => {
    expect(
      trainActions({ state: 'running', mode: 'timetable', finishing: false })
    ).toEqual({ start: false, finish: true, stop: true })
  })
  it('offers only Stop while finishing or driven by hand', () => {
    expect(
      trainActions({ state: 'running', mode: 'timetable', finishing: true })
    ).toEqual({ start: false, finish: false, stop: true })
    expect(
      trainActions({ state: 'running', mode: 'manual', finishing: false })
    ).toEqual({ start: false, finish: false, stop: true })
  })
  it('offers Start and Stop when stalled', () => {
    expect(
      trainActions({ state: 'stalled', mode: 'timetable', finishing: false })
    ).toEqual({ start: true, finish: false, stop: true })
  })
})
