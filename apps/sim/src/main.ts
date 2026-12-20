import { sendPacket } from './bus.ts'
import { hasFlag, port } from './options.ts'
import { createSimServer } from './server.ts'
import { status } from './status.ts'
import { startBusyTraffic } from './traffic.ts'
import { tickTrain } from './train/index.ts'
import { broadcast } from './webSocket.ts'

setInterval(tickTrain, 100)
setInterval(() => broadcast({ type: 'status', status: status() }), 5000)
setInterval(
  () => sendPacket(0xbb, 'RQ_SL_DATA', [0xbb, 5, 0, 0x41], { slot: 5 }),
  9000
)
if (hasFlag('busy')) startBusyTraffic()

createSimServer().listen(port, () =>
  console.log(`simulated gateway on ${port}`)
)
