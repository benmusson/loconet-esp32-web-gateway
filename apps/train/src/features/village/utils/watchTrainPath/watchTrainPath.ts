/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import { type TrainAppState, trainStore } from '../../../../store'
import isPowered from '../../../../utils/isPowered'
import pathPoint from '../pathPoint'
import type { TrackGeometry } from '../trackPoint'
import trainFraction from '../trainFraction'
import trainPath, { type PathPoint } from '../trainPath'

export interface TrainPathWatch {
  config: TrainConfig
  geometry: TrackGeometry
  reduced: boolean
  onPath: (path: PathPoint[] | null, state: TrainAppState) => void
}

const halted = ({ train, power }: TrainAppState) =>
  !isPowered(power.state) || train?.state === 'stalled'

const positionInputs = (state: TrainAppState) => [
  state.train,
  state.trainAt,
  state.zoneEntries,
  state.departure,
  state.power.state,
]

const sameInputs = (a: unknown[], b: unknown[]) =>
  a.every((value, index) => value === b[index])

/**
 * Work out the way the train will be drawn now and afresh each time news of it arrives, from
 * where it is drawn at that moment to where it should come to rest, following its estimated
 * position. A train that has stalled or lost power stays where it is drawn. With less motion
 * the train sits in the middle of its zone.
 * @param watch The configuration, the track, whether to leave out motion, and what to do with
 * each new path (null while the train has not been found).
 * @returns A function that stops watching.
 */
export default function watchTrainPath({
  config,
  geometry,
  reduced,
  onPath,
}: TrainPathWatch): () => void {
  let drawn: { start: number; path: PathPoint[] } | null = null
  let seen = positionInputs(trainStore.getState())

  const plan = () => {
    const state = trainStore.getState()
    const start = Date.now()
    const shown = drawn ? pathPoint(drawn.path, start - drawn.start) : null
    const path =
      halted(state) && shown !== null
        ? [{ ms: 0, fraction: shown }]
        : trainPath({
            at: (time) => trainFraction(state, config, geometry, time, reduced),
            start,
            shown: reduced ? null : shown,
            direction: state.train?.direction ?? 'forward',
          })
    drawn = path && { start, path }
    onPath(path, state)
  }

  plan()
  return trainStore.subscribe(() => {
    const next = positionInputs(trainStore.getState())
    if (sameInputs(seen, next)) return
    seen = next
    plan()
  })
}
