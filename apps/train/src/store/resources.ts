import { createResource } from '@esp32-web/ui'
import { gateway } from '@loconet-gateway/common'

export const settingsResource = createResource(gateway.getTrainSettings)
