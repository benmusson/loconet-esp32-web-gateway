import type { TrainStatus } from '@loconet-gateway/api'

import type { Lap } from '../lapTimes'

/**
 * The last full lap's duration: as the gateway measured it when it reports one, otherwise the
 * last lap timed in this page, or null.
 * @param train The train's status.
 * @param laps Laps timed in this page, oldest first.
 */
export default function lastLapMs(
  train: Pick<TrainStatus, 'last_lap_ms'>,
  laps: readonly Lap[]
): number | null {
  return train.last_lap_ms ?? laps.at(-1)?.duration ?? null
}
