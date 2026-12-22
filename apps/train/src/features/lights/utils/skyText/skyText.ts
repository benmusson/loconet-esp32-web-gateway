/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsMoment, LightsSky } from '@loconet-web-gateway/api'
import { timeText } from '@loconet-web-gateway/ui'

const MOMENT_NAMES: Record<LightsMoment, string> = {
  dusk: 'Dusk',
  lights_out: 'Lights out',
  night_life: 'Night life',
  house_party: 'A house party',
}

/**
 * Today's moments in a sentence, such as `Dusk starts at 4:12 PM today.`, with the cloud cover when the weather
 * moved it.
 * @param sky Today's moments as the gateway reports them.
 * @param located Whether the village has a location.
 */
export default function skyText(sky: LightsSky, located: boolean): string {
  if (sky.moment) return `${MOMENT_NAMES[sky.moment]} is on now.`
  if (!located) return 'Set the village’s town so Dusk knows when the sun sets.'
  if (!sky.dusk) {
    return sky.sunset
      ? `Sunset is at ${timeText(sky.sunset)} today.`
      : 'Waiting for the gateway’s clock.'
  }
  const cloud =
    sky.cloud_cover === null ? '' : ` Cloud cover ${sky.cloud_cover}%.`
  return `Dusk starts at ${timeText(sky.dusk)} today.${cloud}`
}

/**
 * The name people know a moment by.
 * @param moment The moment.
 */
export const momentName = (moment: LightsMoment) => MOMENT_NAMES[moment]
