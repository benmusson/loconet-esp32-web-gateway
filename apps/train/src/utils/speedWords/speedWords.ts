/* SPDX-License-Identifier: GPL-3.0-or-later */
export interface SpeedWords {
  word: string
  percent: number
}

/**
 * A speed in words, such as `Gentle`, `Steady` or `Brisk`, with its share of the speed limit.
 * @param speed The speed, 0 to 126.
 * @param limit The highest speed allowed.
 */
export default function speedWords(speed: number, limit: number): SpeedWords {
  const percent = Math.round(
    (Math.min(speed, limit) / Math.max(1, limit)) * 100
  )
  if (speed <= 0) return { word: 'Stopped', percent: 0 }
  if (percent < 35) return { word: 'Gentle', percent }
  if (percent < 70) return { word: 'Steady', percent }
  return { word: 'Brisk', percent }
}
