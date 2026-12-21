/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import trayDetents from '../../../src/pages/Home/trayDetents'

describe('trayDetents', () => {
  it('adds each section in turn after the grabber', () => {
    expect(
      trayDetents({ screen: 852, safeTop: 59, sections: [180, 300, 200] })
    ).toEqual([200, 500, 700])
  })
  it('never grows taller than the screen below the status bar', () => {
    expect(
      trayDetents({ screen: 852, safeTop: 59, sections: [180, 300, 900] })
    ).toEqual([200, 500, 781])
  })
  it('skips empty sections and waits for measuring', () => {
    expect(
      trayDetents({ screen: 852, safeTop: 59, sections: [180, 0, 200] })
    ).toEqual([200, 400])
    expect(trayDetents({ screen: 0, safeTop: 0, sections: [180] })).toEqual([])
  })
})
