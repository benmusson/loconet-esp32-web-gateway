/* SPDX-License-Identifier: GPL-3.0-or-later */

import { sendInputRep } from './bus.ts'

const BUSY_INTERVAL_MS = 250
const SENSORS = 16

/** Fill the bus with sensor reports from other devices, four a second, as a busy layout would. */
export function startBusyTraffic(): void {
  let count = 0
  setInterval(() => {
    sendInputRep((count % SENSORS) + 1, count % 2 ? 'off' : 'on', 'aux')
    count++
  }, BUSY_INTERVAL_MS)
}
