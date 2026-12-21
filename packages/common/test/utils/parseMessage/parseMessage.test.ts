/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import parseMessage from '../../../src/utils/parseMessage'

describe('parseMessage', () => {
  it('parses JSON frames', () => {
    expect(
      parseMessage('{"type":"power","power":{"state":"on","updated_ms":1}}')
    ).toEqual({ type: 'power', power: { state: 'on', updated_ms: 1 } })
  })
  it('returns null for frames that are not JSON', () => {
    expect(parseMessage('pong')).toBeNull()
  })
})
