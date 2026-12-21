/* SPDX-License-Identifier: GPL-3.0-or-later */

import { gateway, request } from '@loconet-web-gateway/common'
import { createResource } from '@loconet-web-gateway/ui'

import type { OpenApiDocument } from '../types/openApi'

export const openApiResource = createResource(() =>
  request<OpenApiDocument>('GET', '/openapi.json')
)
export const networkResource = createResource(gateway.getNetwork)
export const logResource = createResource(gateway.getLog)
export const trainSettingsResource = createResource(gateway.getTrainSettings)
