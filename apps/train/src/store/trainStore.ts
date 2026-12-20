import { createStore } from '@esp32-web/ui'
import {
  type GatewayAction,
  type GatewayState,
  gatewayReducer,
  initialGatewayState,
} from '@loconet-gateway/common'

export const trainStore = createStore<GatewayState, GatewayAction>(
  gatewayReducer,
  initialGatewayState
)
