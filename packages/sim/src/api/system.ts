/* SPDX-License-Identifier: GPL-3.0-or-later */

import { performance } from '../performance.ts'
import { gatewayTime, status } from '../status.ts'
import { wallClock } from '../wallClock.ts'
import type { Handlers } from './handlers.ts'
import { notFound, reply } from './reply.ts'

const LOG = [
  'I (601) main: LocoNet Web Gateway starting',
  'I (801) gateway: LocoNet started, throttle ID 4080',
  '',
].join('\n')
const FIRMWARE = { bytes: 1_245_184, partition: 'ota_1' }

const clock = () => ({
  time: gatewayTime(),
  source: wallClock.source(),
  settings: wallClock.settings(),
})

/** Status and the system routes. */
export const systemHandlers = {
  getStatus: () => reply(200, status()),
  getNetwork: () => reply(200, { ssid: 'Home', hostname: 'loconet-gw' }),
  setNetwork: () => reply(202),
  getTime: () => reply(200, clock()),
  setTime: ({ unix_ms }) => {
    wallClock.set(unix_ms)
    return reply(200, clock())
  },
  setTimeSettings: (settings) => {
    wallClock.configure(settings)
    return reply(200, clock())
  },
  installFirmware: () => reply(202, FIRMWARE),
  restart: () => reply(202),
  getPerformance: () => reply(200, performance()),
  getLog: () => ({ status: 200, text: LOG }),
  getCrashDump: () => notFound('No crash dump is stored'),
  deleteCrashDump: () => reply(204),
} satisfies Partial<Handlers>
