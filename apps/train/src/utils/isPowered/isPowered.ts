/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Power } from '@loconet-web-gateway/api'

/**
 * Whether the track has power, treating an unknown state as on until told otherwise.
 * @param power The track power state.
 */
export default function isPowered(power: Power['state']): boolean {
  return power !== 'off' && power !== 'emergency_stop'
}
