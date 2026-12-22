/* SPDX-License-Identifier: GPL-3.0-or-later */

import { lightsWorld } from '../lights/index.ts'
import { village, villageProblem } from '../village/index.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, reply } from './reply.ts'

/** The village layout's routes under `/api/village`. */
export const villageHandlers = {
  getVillage: () => reply(200, village),
  setVillage: (config) => {
    const problem = villageProblem(config) ?? lightsWorld.villageProblem(config)
    if (problem !== null) return badRequest(problem)
    village.saved = true
    village.config = config
    lightsWorld.useVillage(config)
    return reply(200, village)
  },
} satisfies Partial<Handlers>
