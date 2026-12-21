/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Status } from '@loconet-web-gateway/api'

import type { RunningFirmware } from '../runningFirmware'

export type FirmwareOutcome = 'verifying' | 'installed' | 'rolled_back'

/**
 * What became of a firmware update, judged from the status after the gateway restarted. The new
 * image runs from the other app partition and stays `pending_verify` until it has kept the network
 * for 15 s; if it fails, the gateway goes back to the old partition.
 * @param before The firmware running when the upload started.
 * @param after The status reported after the restart.
 */
export default function firmwareOutcome(
  before: RunningFirmware,
  after: Status
): FirmwareOutcome {
  if (after.system.partition === before.partition) return 'rolled_back'
  if (after.system.ota_state === 'pending_verify') return 'verifying'
  return 'installed'
}
