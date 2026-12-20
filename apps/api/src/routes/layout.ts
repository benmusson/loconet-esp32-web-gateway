import { defineRoutes } from '@esp32-web/api-tools'
import { Type } from '@sinclair/typebox'

import { Power, Sensor, Slot, Switch, SwitchDirection } from '../schemas'
import { badRequest, conflict, json, notFound, unavailable } from './responses'

const SwitchAddress = Type.Integer({ minimum: 1, maximum: 2048 })

export const layoutRoutes = defineRoutes([
  {
    method: 'get',
    path: '/api/power',
    operationId: 'getPower',
    tag: 'layout',
    summary: 'Track power',
    responses: { 200: json('Track power', Power) },
  },
  {
    method: 'put',
    path: '/api/power',
    operationId: 'setPower',
    tag: 'layout',
    summary: 'Switch track power on or off, or stop every loco',
    description:
      'Sends OPC_GPON, OPC_GPOFF or OPC_IDLE. The power state changes when the message is seen on the bus.',
    body: Type.Object({
      state: Type.Union([
        Type.Literal('on'),
        Type.Literal('off'),
        Type.Literal('emergency_stop'),
      ]),
    }),
    responses: {
      202: json('Queued', Power),
      400: badRequest,
      503: unavailable,
    },
  },
  {
    method: 'get',
    path: '/api/slots',
    operationId: 'listSlots',
    tag: 'layout',
    summary: 'Command station slots seen on the bus',
    responses: { 200: json('Slots', Type.Array(Slot)) },
  },
  {
    method: 'post',
    path: '/api/slots/scan',
    operationId: 'scanSlots',
    tag: 'layout',
    summary: 'Ask the command station for every loco slot',
    description:
      'Sends OPC_RQ_SL_DATA for slots 1 to 119, paced so the bus stays usable. The answers arrive as slot events.',
    responses: {
      202: json('Scan started', Type.Object({ slots: Type.Integer() })),
      409: conflict,
    },
  },
  {
    method: 'get',
    path: '/api/slots/{slot}',
    operationId: 'getSlot',
    tag: 'layout',
    summary: 'One slot',
    params: { slot: Type.Integer({ minimum: 1, maximum: 127 }) },
    responses: { 200: json('Slot', Slot), 400: badRequest, 404: notFound },
  },
  {
    method: 'get',
    path: '/api/switches',
    operationId: 'listSwitches',
    tag: 'layout',
    summary: 'Switches seen on the bus',
    responses: { 200: json('Switches', Type.Array(Switch)) },
  },
  {
    method: 'get',
    path: '/api/switches/{address}',
    operationId: 'getSwitch',
    tag: 'layout',
    summary: 'One switch',
    params: { address: SwitchAddress },
    responses: { 200: json('Switch', Switch), 400: badRequest, 404: notFound },
  },
  {
    method: 'put',
    path: '/api/switches/{address}',
    operationId: 'setSwitch',
    tag: 'layout',
    summary: 'Set a switch',
    description:
      'Sends OPC_SW_REQ with the output on, then the same request with the output off 200 ms later, as hand throttles do.',
    params: { address: SwitchAddress },
    body: Type.Object({ direction: SwitchDirection }),
    responses: {
      202: json(
        'Queued',
        Type.Object({ address: SwitchAddress, direction: SwitchDirection })
      ),
      400: badRequest,
      503: unavailable,
    },
  },
  {
    method: 'get',
    path: '/api/sensors',
    operationId: 'listSensors',
    tag: 'layout',
    summary: 'Sensor inputs seen on the bus (OPC_INPUT_REP)',
    responses: { 200: json('Sensors', Type.Array(Sensor)) },
  },
])
