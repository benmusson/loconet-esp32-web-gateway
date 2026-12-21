/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTimetable } from '@loconet-web-gateway/api'

export type SpeedLevel = 'slow' | 'medium' | 'fast'

type Speeds = Pick<
  TrainTimetable,
  'leisurely_speed' | 'regular_speed' | 'express_speed'
>

const SHARES: Record<SpeedLevel, [number, number, number]> = {
  slow: [0.25, 0.35, 0.5],
  medium: [0.35, 0.55, 0.75],
  fast: [0.45, 0.7, 0.9],
}

/**
 * The leisurely, regular and express speeds for an overall level, as shares of the top speed.
 * @param level Slow, medium or fast.
 * @param topSpeed The train's top speed, 1 to 126.
 */
export function timetableSpeeds(level: SpeedLevel, topSpeed: number): Speeds {
  const [leisurely, regular, express] = SHARES[level].map((share) =>
    Math.max(1, Math.round(share * topSpeed))
  )
  return {
    leisurely_speed: leisurely,
    regular_speed: regular,
    express_speed: express,
  }
}

/**
 * The overall level whose regular speed is closest to the one set.
 * @param regularSpeed The regular speed.
 * @param topSpeed The train's top speed, 1 to 126.
 */
export default function speedLevel(
  regularSpeed: number,
  topSpeed: number
): SpeedLevel {
  const levels = Object.keys(SHARES) as SpeedLevel[]
  const distance = (level: SpeedLevel) =>
    Math.abs(timetableSpeeds(level, topSpeed).regular_speed - regularSpeed)
  return levels.reduce((best, level) =>
    distance(level) < distance(best) ? level : best
  )
}
