/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import controllerAddress from '../../../../../src/features/lights/utils/controllerAddress'

const found = {
  name: 'WLED',
  hostname: 'wled-village.local',
  ip: '192.168.1.40',
  port: 80,
}

describe('controllerAddress', () => {
  it('uses the host name, with the port only when it isn’t 80', () => {
    expect(controllerAddress(found)).toBe('wled-village.local')
    expect(controllerAddress({ ...found, port: 8080 })).toBe(
      'wled-village.local:8080'
    )
  })
  it('uses the IP address when there is no host name', () => {
    expect(controllerAddress({ ...found, hostname: '' })).toBe('192.168.1.40')
  })
})
