/* SPDX-License-Identifier: GPL-3.0-or-later */

import { status } from '../status.ts'
import type { Handlers } from './handlers.ts'
import { notFound, reply } from './reply.ts'

const LOG = [
  'I (601) main: LocoNet Web Gateway starting',
  'I (801) gateway: LocoNet started, throttle ID 4080',
  '',
].join('\n')
const FIRMWARE = { bytes: 1_245_184, partition: 'ota_1' }

/** Status and the system routes. */
export const systemHandlers = {
  getStatus: () => reply(200, status()),
  getNetwork: () => reply(200, { ssid: 'Home', hostname: 'loconet-gw' }),
  setNetwork: () => reply(202),
  installFirmware: () => reply(202, FIRMWARE),
  restart: () => reply(202),
  getLog: () => ({ status: 200, text: LOG }),
  getCrashDump: () => notFound('No crash dump is stored'),
  deleteCrashDump: () => reply(204),
} satisfies Partial<Handlers>
