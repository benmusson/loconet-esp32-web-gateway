/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import transmitLabel from '../../../src/utils/transmitLabel'

describe('transmitLabel', () => {
  it('labels every result', () => {
    expect(transmitLabel('ok')).toBe('Sent')
    expect(transmitLabel('bus_busy')).toBe('Bus busy')
    expect(transmitLabel('no_echo')).toBe('No echo')
    expect(transmitLabel('disconnected')).toBe('Not connected')
    expect(transmitLabel('cancelled')).toBe('Cancelled')
  })
})
