/* SPDX-License-Identifier: GPL-3.0-or-later */

import { type HouseAnswer, lightsWorld } from '../lights/index.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, conflict, notFound, type Reply, reply } from './reply.ts'

function houseReply(answer: HouseAnswer, status: number): Reply {
  if (answer === 'no_house') return notFound('No such house')
  if (answer === 'not_connected') {
    return conflict("The lights board isn't connected")
  }
  return reply(status, lightsWorld.status())
}

/** The village lights' routes under `/api/lights`. */
export const lightsHandlers = {
  getLights: () => reply(200, lightsWorld.status()),
  switchLights: ({ on }) => reply(200, lightsWorld.switchVillage(on)),
  switchHouse: (house, { on }) =>
    houseReply(lightsWorld.switchHouse(house, on), 200),
  findHouse: (house) => houseReply(lightsWorld.findHouse(house), 202),
  listLightsEffects: () => reply(200, lightsWorld.effects()),
  getLightsSettings: () => reply(200, lightsWorld.settings()),
  setLightsSettings: (config) => {
    const problem = lightsWorld.problem(config)
    return problem === null
      ? reply(200, lightsWorld.configure(config))
      : badRequest(problem)
  },
} satisfies Partial<Handlers>
