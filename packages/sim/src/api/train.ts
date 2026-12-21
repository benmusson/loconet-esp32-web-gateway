/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'

import { trainWorld } from '../train/index.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, reply } from './reply.ts'

const INCONSISTENT_CONFIG =
  'Two zones share a sensor, or dwell_min_s is more than dwell_max_s'

const isConsistent = ({ zones, timetable }: TrainConfig) =>
  timetable.dwell_min_s <= timetable.dwell_max_s &&
  new Set(zones.map((zone) => zone.sensor)).size === zones.length

/** The train's routes under `/api/train`. */
export const trainHandlers = {
  getTrain: () => reply(200, trainWorld.status()),
  driveTrain: (request) => reply(202, trainWorld.drive(request)),
  startTrain: () => reply(202, trainWorld.start()),
  finishTrain: () => reply(202, trainWorld.finish()),
  stopTrain: () => reply(202, trainWorld.stop()),
  getTrainSettings: () => reply(200, trainWorld.settings()),
  setTrainSettings: (config) =>
    isConsistent(config)
      ? reply(200, trainWorld.configure(config))
      : badRequest(INCONSISTENT_CONFIG),
} satisfies Partial<Handlers>
