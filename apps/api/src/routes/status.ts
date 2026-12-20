import { defineRoutes } from '@esp32-web/api-tools'

import { Status } from '../schemas'
import { json } from './responses'

export const statusRoutes = defineRoutes([
  {
    method: 'get',
    path: '/api/status',
    operationId: 'getStatus',
    tag: 'status',
    summary: 'Gateway status',
    responses: { 200: json('Status', Status) },
  },
])
