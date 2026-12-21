/* SPDX-License-Identifier: GPL-3.0-or-later */

import { sendPacket } from './bus.ts'
import { hasFlag, port } from './options.ts'
import { createSimServer } from './server.ts'
import { status } from './status.ts'
import { startBusyTraffic } from './traffic.ts'
import { trainWorld } from './train/index.ts'
import { TRAIN_SLOT } from './train/loco.ts'
import { broadcast } from './webSocket.ts'

const TICK_MS = 100
const STATUS_MS = 5000
const SLOT_POLL_MS = 9000

setInterval(trainWorld.tick, TICK_MS)
setInterval(() => broadcast({ type: 'status', status: status() }), STATUS_MS)
setInterval(
  () => sendPacket('RQ_SL_DATA', [TRAIN_SLOT, 0], { slot: TRAIN_SLOT }),
  SLOT_POLL_MS
)
if (hasFlag('busy')) startBusyTraffic()

createSimServer().listen(port, () =>
  console.log(`simulated gateway on http://localhost:${port}`)
)
