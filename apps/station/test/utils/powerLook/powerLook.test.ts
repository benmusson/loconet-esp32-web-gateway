/* SPDX-License-Identifier: GPL-3.0-or-later */
import { describe, expect, it } from 'vitest'

import powerLook from '../../../src/utils/powerLook'

describe('powerLook', () => {
  it('offers to turn the track off while it is on', () => {
    expect(powerLook('on')).toMatchObject({
      label: 'Track on',
      action: 'Turn off',
      command: 'off',
    })
  })
  it('offers to turn the track on in every other state', () => {
    expect(powerLook('off').command).toBe('on')
    expect(powerLook('emergency_stop')).toMatchObject({
      label: 'Stopped',
      command: 'on',
    })
    expect(powerLook('unknown').action).toBe('Turn on')
  })
})
