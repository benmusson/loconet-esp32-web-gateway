import { createResource } from '@esp32-web/ui'
import { gateway } from '@loconet-gateway/common'

export const openApiResource = createResource(gateway.getOpenApi)
export const networkResource = createResource(gateway.getNetwork)
export const logResource = createResource(gateway.getLog)
export const trainSettingsResource = createResource(gateway.getTrainSettings)
