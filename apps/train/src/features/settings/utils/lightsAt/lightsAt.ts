/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainFunction } from '@loconet-web-gateway/api'

/**
 * The buttons with the lights on one of them, which becomes a toggle, and on no other; or on
 * none.
 * @param buttons The train's buttons.
 * @param index The button that is the lights, or null for none.
 */
export default function lightsAt(
  buttons: TrainFunction[],
  index: number | null
): TrainFunction[] {
  return buttons.map((button, at) =>
    at === index
      ? { ...button, lights: true, momentary: false }
      : { ...button, lights: false }
  )
}
