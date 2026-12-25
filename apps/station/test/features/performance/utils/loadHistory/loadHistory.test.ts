/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import loadHistory, {
  LOAD_HISTORY_LENGTH,
} from '../../../../../src/features/performance/utils/loadHistory'

const point = (at_us: number) => ({ at_us, loads: [0.1, 0.2] })

describe('loadHistory', () => {
  it('keeps the newest points up to the limit', () => {
    let history = [point(1)]
    for (let at = 2; at <= LOAD_HISTORY_LENGTH + 5; at++) {
      history = loadHistory(history, point(at))
    }
    expect(history).toHaveLength(LOAD_HISTORY_LENGTH)
    expect(history[0].at_us).toBe(6)
  })

  it('starts again after a restart', () => {
    expect(loadHistory([point(5), point(6)], point(1))).toEqual([point(1)])
  })
})
