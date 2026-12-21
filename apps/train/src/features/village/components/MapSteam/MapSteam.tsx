/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMemo } from 'react'

import loops from '../../utils/loops'
import type { TrainSound } from '../../utils/trainSound'
import Loop from '../Loop'

export interface MapSteamProps {
  moving: boolean
  stalled: boolean
  pace: number
  sound: TrainSound | null
  active: boolean
  reduced: boolean
}

const PUFFS = [0, 1 / 3, 2 / 3]
const PAIR = [0, 0.5]

/**
 * What rises from the engine: puffs of steam while it moves (more often the faster it goes), a
 * red ring while it is stalled, and rings or bursts of steam while the bell or whistle is held.
 */
export default function MapSteam({
  moving,
  stalled,
  pace,
  sound,
  active,
  reduced,
}: MapSteamProps) {
  const motion = { active, reduced }
  const steam = Math.round((0.7 + pace * 0.8) * 10) / 10
  const puff = useMemo(
    () => ({ ...loops.puff, duration: loops.puff.duration / steam }),
    [steam]
  )
  return (
    <>
      {moving &&
        PUFFS.map((phase) => (
          <Loop
            key={phase}
            className="map-puff"
            loop={puff}
            phase={phase}
            {...motion}
          />
        ))}
      {stalled && (
        <Loop className="map-stall-ring" loop={loops.breathe} {...motion} />
      )}
      {sound === 'bell' &&
        PAIR.map((phase) => (
          <Loop
            key={phase}
            className="map-sound-ring"
            loop={loops.ring}
            phase={phase}
            {...motion}
          />
        ))}
      {(sound === 'whistle' || sound === 'puff') &&
        PAIR.map((phase) => (
          <Loop
            key={phase}
            className="map-sound-steam"
            loop={loops.burst}
            phase={phase}
            {...motion}
          />
        ))}
    </>
  )
}
