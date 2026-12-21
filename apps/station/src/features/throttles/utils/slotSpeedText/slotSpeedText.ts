/* SPDX-License-Identifier: GPL-3.0-or-later */
import slotSpeed from '../../../../utils/slotSpeed'

/**
 * A slot's speed byte in words: `emergency stop`, or the throttle speed as a number.
 * @param speedByte The slot's speed byte.
 */
export default function slotSpeedText(speedByte: number): string {
  const speed = slotSpeed(speedByte)
  return speed === 'emergency_stop' ? 'emergency stop' : String(speed)
}
