/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { useRef } from 'react'

import useTrainMotion, { type MovingPart } from '../../hooks/useTrainMotion'
import type { TrackGeometry } from '../../utils/trackPoint'
import type { TrainSound } from '../../utils/trainSound'
import tunnelClip from '../../utils/tunnelClip'
import MapCar, { type CarKind } from '../MapCar'
import MapSteam from '../MapSteam'
import './mapTrain.css'

const CARS: { kind: CarKind; behind: number }[] = [
  { kind: 'carriage', behind: 89 },
  { kind: 'carriage', behind: 56 },
  { kind: 'tender', behind: 29 },
  { kind: 'loco', behind: 0 },
]

const STEAM_AHEAD = -13

export interface MapTrainProps {
  config: TrainConfig
  geometry: TrackGeometry
  tunnels: number[]
  lightsOn: boolean
  moving: boolean
  stalled: boolean
  sound: TrainSound | null
  pace: number
  reduced: boolean
  active: boolean
}

/**
 * The train on the map: a steam engine with its tender and two carriages, gliding along the track
 * between sensor reports in either direction (in reverse the engine pushes its train, still facing
 * forward), standing at platforms, and standing still where it was when the power goes or it
 * stalls, with a soft headlamp when the lights are on, steam while it moves (more of it the faster
 * it goes), and rings or a puff while the bell or whistle is held. It disappears inside tunnels,
 * its steam rising from them. Drawn in HTML over the map so the compositor moves it without
 * redrawing the village.
 */
export default function MapTrain({
  config,
  geometry,
  tunnels,
  lightsOn,
  moving,
  stalled,
  sound,
  pace,
  reduced,
  active,
}: MapTrainProps) {
  const parts = useRef<MovingPart[]>([
    ...CARS.map(({ behind }) => ({ element: null, behind, turns: true })),
    { element: null, behind: STEAM_AHEAD, turns: false },
  ])
  useTrainMotion({ parts, config, geometry, reduced, active })
  const keep = (index: number) => (element: HTMLElement | null) => {
    parts.current[index].element = element
  }

  return (
    <>
      <div
        className="map-train"
        data-lights={lightsOn || undefined}
        style={{ clipPath: tunnelClip(tunnels, geometry) }}
      >
        {CARS.map(({ kind, behind }, index) => (
          <div
            key={behind}
            ref={keep(index)}
            className="map-car"
            style={{ visibility: 'hidden' }}
          >
            <MapCar kind={kind} />
          </div>
        ))}
      </div>
      <div
        ref={keep(CARS.length)}
        className="map-steam"
        style={{ visibility: 'hidden' }}
      >
        <MapSteam
          moving={moving && !reduced}
          stalled={stalled}
          pace={pace}
          sound={sound}
          active={active}
          reduced={reduced}
        />
      </div>
    </>
  )
}
