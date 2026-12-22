/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainConfig } from '@loconet-web-gateway/api'

import { trainWorld } from '../train/index.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, reply } from './reply.ts'

function configProblem({
  zones,
  timetable,
  train,
}: TrainConfig): string | null {
  const numbers = new Set(train.functions.map((button) => button.number))
  const lights = train.functions.filter((button) => button.lights)
  if (new Set(zones.map((zone) => zone.sensor)).size !== zones.length) {
    return 'Two zones share a sensor'
  }
  if (timetable.dwell_min_s > timetable.dwell_max_s) {
    return 'dwell_min_s is more than dwell_max_s'
  }
  if (numbers.size !== train.functions.length) {
    return 'Two functions share a number'
  }
  if (lights.length > 1) return 'More than one function is the lights'
  if (lights[0]?.momentary) return 'The lights function is momentary'
  return null
}

/** The train's routes under `/api/train`. */
export const trainHandlers = {
  getTrain: () => reply(200, trainWorld.status()),
  driveTrain: (request) => reply(202, trainWorld.drive(request)),
  startTrain: () => reply(202, trainWorld.start()),
  finishTrain: () => reply(202, trainWorld.finish()),
  stopTrain: () => reply(202, trainWorld.stop()),
  getTrainLearn: () => reply(200, trainWorld.learning()),
  learnTrain: () => reply(202, trainWorld.learn()),
  getTrainSettings: () => reply(200, trainWorld.settings()),
  setTrainSettings: (config) => {
    const problem = configProblem(config)
    return problem === null
      ? reply(200, trainWorld.configure(config))
      : badRequest(problem)
  },
} satisfies Partial<Handlers>
