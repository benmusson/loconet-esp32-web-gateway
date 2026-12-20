import { defineRoutes } from '@esp32-web/api-tools'
import { Type } from '@sinclair/typebox'

import { AcquireRequest, DriveRequest, LocoAddress, Throttle } from '../schemas'
import { badRequest, conflict, json, notFound, unavailable } from './responses'

export const throttleRoutes = defineRoutes([
  {
    method: 'get',
    path: '/api/throttles',
    operationId: 'listThrottles',
    tag: 'throttles',
    summary: 'Throttles the gateway holds',
    responses: { 200: json('Throttles', Type.Array(Throttle)) },
  },
  {
    method: 'post',
    path: '/api/throttles',
    operationId: 'acquireThrottle',
    tag: 'throttles',
    summary: 'Acquire a loco',
    description:
      'Starts acquiring the loco and returns the throttle in state `requesting`. Follow its throttle events: it ends `in_use`, or `failed` with an error. With `steal`, a loco in use by another throttle is taken over. Acquiring a loco the gateway already drives returns its throttle unchanged.',
    body: AcquireRequest,
    responses: {
      200: json('Already driving this loco', Throttle),
      202: json('Acquiring', Throttle),
      400: badRequest,
      503: unavailable,
    },
  },
  {
    method: 'get',
    path: '/api/throttles/{address}',
    operationId: 'getThrottle',
    tag: 'throttles',
    summary: 'One throttle',
    params: { address: LocoAddress },
    responses: {
      200: json('Throttle', Throttle),
      400: badRequest,
      404: notFound,
    },
  },
  {
    method: 'patch',
    path: '/api/throttles/{address}',
    operationId: 'driveThrottle',
    tag: 'throttles',
    summary: 'Drive a loco',
    description:
      'Changes any of speed, direction and functions. Direction is sent first, then speed, then functions. `emergency_stop: true` stops the loco at once and takes priority over `speed`.',
    params: { address: LocoAddress },
    body: DriveRequest,
    responses: {
      202: json('Queued', Throttle),
      400: badRequest,
      404: notFound,
      409: conflict,
      503: unavailable,
    },
  },
  {
    method: 'delete',
    path: '/api/throttles/{address}',
    operationId: 'releaseThrottle',
    tag: 'throttles',
    summary: 'Release a loco',
    description:
      'Stops the loco, marks its slot common so another throttle can take it, and removes the throttle. A failed or lost throttle stays listed until it is released this way.',
    params: { address: LocoAddress },
    responses: {
      204: { description: 'Released' },
      400: badRequest,
      404: notFound,
    },
  },
])
