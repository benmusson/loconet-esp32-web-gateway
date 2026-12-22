/* SPDX-License-Identifier: GPL-3.0-or-later */

import { allThrottles } from './api/throttles.ts'
import { packets, power, sensors, switches } from './bus.ts'
import { now } from './clock.ts'
import { lightsWorld } from './lights/index.ts'
import { status } from './status.ts'
import { trainWorld } from './train/index.ts'

/** Everything a new WebSocket client needs, sent as its first message. */
export const snapshot = () => ({
  type: 'snapshot',
  ts: now(),
  status: status(),
  power,
  slots: [trainWorld.slot()],
  switches: [...switches.values()],
  sensors: [...sensors.values()],
  throttles: allThrottles(),
  train: trainWorld.status(),
  lights: lightsWorld.status(),
  packets,
})
