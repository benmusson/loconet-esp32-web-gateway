/* SPDX-License-Identifier: GPL-3.0-or-later */

import { now, villageNow } from '../clock.ts'
import { cloudCover, hasFlag, wledPort } from '../options.ts'
import { trainWorld } from '../train/index.ts'
import { village } from '../village/index.ts'
import { wallClock } from '../wallClock.ts'
import { broadcast } from '../webSocket.ts'
import { createSky } from './sky.ts'
import { createLightsWorld } from './world.ts'

export type { HouseAnswer } from './world.ts'

/** The simulated gateway's village lights, on the stand-in board unless set up otherwise. */
export const lightsWorld = createLightsWorld({
  flags: hasFlag,
  now,
  address: `localhost:${wledPort}`,
  village: village.config,
  sky: createSky({
    now: villageNow,
    date: wallClock.date,
    timeZone: () => trainWorld.settings().config.schedule.time_zone,
    cloudCover,
  }),
  report: (lights) => broadcast({ type: 'lights', lights }),
})
