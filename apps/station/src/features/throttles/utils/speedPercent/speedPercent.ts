/* SPDX-License-Identifier: GPL-3.0-or-later */
import clampSpeed, { SPEED_MAX } from '../../../../utils/clampSpeed'

/**
 * A speed as a whole percentage of full speed.
 * @param speed A throttle speed, 0..126.
 */
export default function speedPercent(speed: number): number {
  return Math.round((clampSpeed(speed) / SPEED_MAX) * 100)
}
