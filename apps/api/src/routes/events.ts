import { defineRoutes } from '@esp32-web/api-tools'

import { Message } from '../schemas'
import { json } from './responses'

export const eventRoutes = defineRoutes([
  {
    method: 'get',
    path: '/api/events',
    operationId: 'events',
    tag: 'events',
    summary: 'WebSocket: live state and bus traffic',
    description:
      'Upgrade to a WebSocket. The first message is a `Snapshot`; every later message is one `Event`. The gateway ignores messages from the client, but a client should send something every 10 s so idle connections are closed before this one.',
    websocket: true,
    responses: { 101: json('Switching protocols', Message) },
  },
])
