/* SPDX-License-Identifier: GPL-3.0-or-later */

import { trainConfigProblem } from '@loconet-web-gateway/api'

import { trainWorld } from '../train/index.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, reply } from './reply.ts'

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
    const problem = trainConfigProblem(config)
    return problem === null
      ? reply(200, trainWorld.configure(config))
      : badRequest(problem)
  },
} satisfies Partial<Handlers>
