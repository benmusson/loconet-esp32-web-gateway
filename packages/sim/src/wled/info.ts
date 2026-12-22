/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { WledState } from './state.ts'

/** How many LEDs the village's board drives across its eight outputs. */
export const LED_COUNT = 224
/** How many segments WLED 0.14 allows on an ESP32. */
export const SEGMENT_LIMIT = 32

/**
 * What `/json/info` says about the stand-in board, shaped like a real WLED 0.14.0.
 * @param state The board's state.
 * @param effectCount How many effects it has.
 * @param uptimeS Seconds since it started.
 */
export const wledInfo = (
  state: WledState,
  effectCount: number,
  uptimeS: number
) => ({
  ver: '0.14.0',
  vid: 2310130,
  leds: {
    count: LED_COUNT,
    pwr: 0,
    fps: 42,
    maxpwr: 0,
    maxseg: SEGMENT_LIMIT,
    seglc: state.seg.map(() => 3),
    lc: 3,
    rgbw: true,
    wv: 2,
    cct: 0,
  },
  str: false,
  name: 'Village lights (simulated)',
  udpport: 21324,
  live: false,
  ws: 1,
  fxcount: effectCount,
  palcount: 71,
  arch: 'esp32',
  brand: 'WLED',
  product: 'FOSS',
  uptime: uptimeS,
})
