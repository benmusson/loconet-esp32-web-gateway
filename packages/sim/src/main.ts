/* SPDX-License-Identifier: GPL-3.0-or-later */

import { sendPacket } from './bus.ts'
import { MESSAGE_INTERVAL_MS } from './lights/core/index.ts'
import { lightsWorld } from './lights/index.ts'
import { hasFlag, port, wledPort } from './options.ts'
import { createSimServer } from './server.ts'
import { status } from './status.ts'
import { startBusyTraffic } from './traffic.ts'
import { trainWorld } from './train/index.ts'
import { TRAIN_SLOT } from './train/loco.ts'
import { broadcast } from './webSocket.ts'
import { createStandInWled } from './wled/standIn.ts'

const TICK_MS = 100
const STATUS_MS = 5000
const SLOT_POLL_MS = 9000

setInterval(trainWorld.tick, TICK_MS)
setInterval(lightsWorld.tick, MESSAGE_INTERVAL_MS)
setInterval(() => broadcast({ type: 'status', status: status() }), STATUS_MS)
setInterval(
  () => sendPacket('RQ_SL_DATA', [TRAIN_SLOT, 0], { slot: TRAIN_SLOT }),
  SLOT_POLL_MS
)
if (hasFlag('busy')) startBusyTraffic()

createSimServer().listen(port, () =>
  console.log(`simulated gateway on http://localhost:${port}`)
)
createStandInWled().server.listen(wledPort, () =>
  console.log(`stand-in WLED board on http://localhost:${wledPort}`)
)
