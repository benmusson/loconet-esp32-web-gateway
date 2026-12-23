/* SPDX-License-Identifier: GPL-3.0-or-later */

import { type HouseAnswer, lightsWorld } from '../lights/index.ts'
import { wledPort } from '../options.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, conflict, notFound, type Reply, reply } from './reply.ts'

function houseReply(answer: HouseAnswer, status: number): Reply {
  if (answer === 'no_house')
    return notFound('No building with lights has that id')
  if (answer === 'not_connected') {
    return conflict("The lights board isn't connected")
  }
  return reply(status, lightsWorld.status())
}

/** The village lights' routes under `/api/lights`. */
export const lightsHandlers = {
  getLights: () => reply(200, lightsWorld.status()),
  switchLights: ({ on }) => reply(200, lightsWorld.switchVillage(on)),
  switchBuilding: (building, { on }) =>
    houseReply(lightsWorld.switchHouse(building, on), 200),
  findBuilding: (building) => houseReply(lightsWorld.findHouse(building), 202),
  startHouseParty: (building) =>
    houseReply(lightsWorld.partyHouse(building), 202),
  listLightsEffects: () => reply(200, lightsWorld.effects()),
  discoverLights: () =>
    reply(200, [
      {
        name: 'WLED stand-in',
        hostname: 'localhost',
        ip: '127.0.0.1',
        port: wledPort,
      },
    ]),
  getLightsSettings: () => reply(200, lightsWorld.settings()),
  setLightsSettings: (config) => {
    const problem = lightsWorld.problem(config)
    return problem === null
      ? reply(200, lightsWorld.configure(config))
      : badRequest(problem)
  },
} satisfies Partial<Handlers>
