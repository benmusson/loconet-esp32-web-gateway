import type { TrainConfig } from '@loconet-gateway/api'

import formatShowTime from '../formatShowTime'
import zoneName from '../zoneName'

/**
 * Goodnight once the train has parked: `All tucked in at Station. See you at 5 pm`, leaving out
 * the second part while the daily show is off.
 * @param config The train configuration.
 * @param zone The zone the train parked in.
 * @param locale A BCP 47 locale for the time; the browser's when left out.
 */
export default function tuckedInText(
  config: TrainConfig,
  zone: number,
  locale?: string
): string {
  const tucked = `All tucked in at ${zoneName(config, zone)}`
  if (!config.schedule.enabled) return tucked
  return `${tucked}. See you at ${formatShowTime(config.schedule.start, locale)}`
}
