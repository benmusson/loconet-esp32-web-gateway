/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'

import { Message } from '../schemas'
import { json } from './responses'

export const eventRoutes = defineRoutes('events', [
  {
    method: 'get',
    path: '/api/events',
    operationId: 'events',
    summary: 'WebSocket: live state and bus traffic',
    description:
      'Upgrade to a WebSocket. The first message is a `Snapshot`; every later message is one `Event`. The gateway ignores messages from the client, but a client should send something every 10 s so idle connections are closed before this one.',
    websocket: true,
    responses: { 101: json('Switching protocols', Message) },
  },
])
