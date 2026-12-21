/* SPDX-License-Identifier: GPL-3.0-or-later */
import { createResource } from '@esp32-web/ui'
import { gateway, request } from '@loconet-gateway/common'

import type { OpenApiDocument } from '../types/openApi'

export const openApiResource = createResource(() =>
  request<OpenApiDocument>('GET', '/openapi.json')
)
export const networkResource = createResource(gateway.getNetwork)
export const logResource = createResource(gateway.getLog)
export const trainSettingsResource = createResource(gateway.getTrainSettings)
