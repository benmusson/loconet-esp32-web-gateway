/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsStatus } from '@loconet-web-gateway/api'

/**
 * How the Light Controller is doing, in a word or two for the settings.
 * @param enabled Whether the controller is in use.
 * @param status The lights as the gateway reports them, or null before it has.
 */
export default function lightsState(
  enabled: boolean,
  status: LightsStatus | null
): string {
  if (!enabled) return 'Off'
  return status?.connected ? 'Connected' : 'Not connected'
}
