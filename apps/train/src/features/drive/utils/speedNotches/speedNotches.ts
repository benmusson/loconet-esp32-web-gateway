/* SPDX-License-Identifier: GPL-3.0-or-later */
import speedWords from '../speedWords'

export interface SpeedNotch {
  word: string
  speed: number
}

const SHARES = [0, 0.2, 0.5, 0.85]

/**
 * The notches on the throttle, from Stop to Brisk, each named as `speedWords` names its speed.
 * @param limit The highest speed allowed.
 */
export default function speedNotches(limit: number): SpeedNotch[] {
  const top = Math.max(1, limit)
  return SHARES.map((share) => {
    const speed = Math.round(share * top)
    return { word: speed === 0 ? 'Stop' : speedWords(speed, top).word, speed }
  })
}
