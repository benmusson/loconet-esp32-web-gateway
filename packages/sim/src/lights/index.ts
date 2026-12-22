/* SPDX-License-Identifier: GPL-3.0-or-later */

import { now } from '../clock.ts'
import { hasFlag, wledPort } from '../options.ts'
import { village } from '../village/index.ts'
import { broadcast } from '../webSocket.ts'
import { createLightsWorld } from './world.ts'

export type { HouseAnswer } from './world.ts'

/** The simulated gateway's village lights, on the stand-in board unless set up otherwise. */
export const lightsWorld = createLightsWorld({
  flags: hasFlag,
  now,
  address: `localhost:${wledPort}`,
  village: village.config,
  report: (lights) => broadcast({ type: 'lights', lights }),
})
