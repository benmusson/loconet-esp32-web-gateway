/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'
import { Type } from '@sinclair/typebox'

import {
  LIGHTS_HOUSE_LIMIT,
  LightsConfig,
  LightsEffect,
  LightsSettings,
  LightsStatus,
  LightsSwitch,
} from '../schemas'
import { badRequest, conflict, json, notFound } from './responses'

const HouseNumber = Type.Integer({ minimum: 1, maximum: LIGHTS_HOUSE_LIMIT })

export const lightsRoutes = defineRoutes('lights', [
  {
    method: 'get',
    path: '/api/lights',
    operationId: 'getLights',
    summary: 'The village lights: the switch, each house and the board',
    responses: { 200: json('Lights', LightsStatus) },
  },
  {
    method: 'put',
    path: '/api/lights',
    operationId: 'switchLights',
    summary: 'Switch the whole village on or off',
    description:
      'Each house keeps its own switch, so houses turned off stay off when the village comes on. While the board is away the change waits and is sent when it connects.',
    body: LightsSwitch,
    responses: { 200: json('Switched', LightsStatus), 400: badRequest },
  },
  {
    method: 'put',
    path: '/api/lights/houses/{house}',
    operationId: 'switchHouse',
    summary: 'Switch one house on or off',
    params: { house: HouseNumber },
    body: LightsSwitch,
    responses: {
      200: json('Switched', LightsStatus),
      400: badRequest,
      404: notFound,
    },
  },
  {
    method: 'post',
    path: '/api/lights/find/{house}',
    operationId: 'findHouse',
    summary: 'Flash one house for 3 s',
    description:
      'The house blinks white, whether or not it is on, then goes back to how it was.',
    params: { house: HouseNumber },
    responses: {
      202: json('Flashing', LightsStatus),
      400: badRequest,
      404: notFound,
      409: conflict,
    },
  },
  {
    method: 'get',
    path: '/api/lights/effects',
    operationId: 'listLightsEffects',
    summary: 'The effects the board has, by name',
    description:
      'Read from the board when the gateway connects. Empty until it has connected once.',
    responses: {
      200: json('Effects', Type.Array(LightsEffect)),
    },
  },
  {
    method: 'get',
    path: '/api/lights/settings',
    operationId: 'getLightsSettings',
    summary: 'The lights board and the houses',
    responses: { 200: json('Settings', LightsSettings) },
  },
  {
    method: 'put',
    path: '/api/lights/settings',
    operationId: 'setLightsSettings',
    summary: 'Save the lights board and the houses',
    description:
      'Takes effect at once and is kept across restarts. The board’s segments are set up again; houses keep their switches by position.',
    body: LightsConfig,
    responses: { 200: json('Saved', LightsSettings), 400: badRequest },
  },
])
