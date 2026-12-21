/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Throttle, TrainSettings } from '@loconet-web-gateway/api'
import { describe, expectTypeOf, it } from 'vitest'

import { gateway } from '../../src/api/gateway'

describe('gateway', () => {
  it('types path parameters, bodies and responses from the route table', () => {
    expectTypeOf(gateway.driveThrottle).parameters.toEqualTypeOf<
      [
        number,
        {
          speed?: number
          direction?: 'forward' | 'reverse'
          emergency_stop?: true
          functions?: Record<string, boolean>
        },
      ]
    >()
    expectTypeOf(
      gateway.acquireThrottle
    ).returns.resolves.toEqualTypeOf<Throttle>()
    expectTypeOf(
      gateway.getTrainSettings
    ).returns.resolves.toEqualTypeOf<TrainSettings>()
    expectTypeOf(gateway.restart).returns.resolves.toBeUndefined()
    expectTypeOf(gateway.getLog).returns.resolves.toBeString()
  })
  it('has no function for the WebSocket or the firmware upload', () => {
    expectTypeOf(gateway).not.toHaveProperty('events')
    expectTypeOf(gateway).not.toHaveProperty('installFirmware')
  })
})
