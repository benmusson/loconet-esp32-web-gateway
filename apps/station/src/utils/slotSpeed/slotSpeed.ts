/* SPDX-License-Identifier: GPL-3.0-or-later */
export type SlotSpeed = number | 'emergency_stop'

/**
 * A slot's speed byte as a throttle speed: 0 is stopped, 1 is an emergency stop, 2..127 are 1..126.
 * @param speedByte The slot's speed byte.
 */
export default function slotSpeed(speedByte: number): SlotSpeed {
  if (speedByte === 1) return 'emergency_stop'
  return speedByte === 0 ? 0 : speedByte - 1
}
