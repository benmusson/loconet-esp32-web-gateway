import { packets, power, sensors, switches } from './bus.ts'
import { now } from './clock.ts'
import { status } from './status.ts'
import { allThrottles } from './throttles.ts'
import { trainSlot, trainView } from './train/index.ts'

/** Everything a new WebSocket client needs, sent as its first message. */
export const snapshot = () => ({
  type: 'snapshot',
  ts: now(),
  status: status(),
  power,
  slots: [trainSlot()],
  switches: [...switches.values()],
  sensors: [...sensors.values()],
  throttles: allThrottles(),
  train: trainView(),
  packets,
})
