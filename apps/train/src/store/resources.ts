/* SPDX-License-Identifier: GPL-3.0-or-later */

import { gateway } from '@loconet-web-gateway/common'
import { createResource } from '@loconet-web-gateway/ui'

export const settingsResource = createResource(gateway.getTrainSettings)
