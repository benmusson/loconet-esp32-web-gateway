/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Status } from '@loconet-web-gateway/api'

export interface RunningFirmware {
  version: string
  partition: string
}

/**
 * The firmware a status reports as running.
 * @param status The gateway status.
 */
export default function runningFirmware(status: Status): RunningFirmware {
  return {
    version: status.firmware.version,
    partition: status.system.partition,
  }
}
