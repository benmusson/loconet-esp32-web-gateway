/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { VillageLights } from '@loconet-web-gateway/api'

/**
 * The LEDs a building uses, as the settings list shows them, such as `LEDs 14–20`.
 * @param lights The building's lights.
 */
export default function ledSpan({
  first_led,
  led_count,
}: VillageLights): string {
  if (led_count === 1) return `LED ${first_led}`
  return `LEDs ${first_led}–${first_led + led_count - 1}`
}
