/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@esp32-web/api-tools'

import { Status } from '../schemas'
import { json } from './responses'

export const statusRoutes = defineRoutes('status', [
  {
    method: 'get',
    path: '/api/status',
    operationId: 'getStatus',
    summary: 'Gateway status',
    responses: { 200: json('Status', Status) },
  },
])
