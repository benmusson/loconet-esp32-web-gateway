import { createStore } from '@esp32-web/ui'

import reducer, { initialState } from './reducer'

export const gatewayStore = createStore(reducer, initialState)
