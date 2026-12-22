/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'
import { Type } from '@sinclair/typebox'

import {
  LightsConfig,
  LightsEffect,
  LightsSettings,
  LightsStatus,
  LightsSwitch,
} from '../schemas'
import { badRequest, conflict, json, notFound } from './responses'

const BuildingId = Type.Integer({ minimum: 1, maximum: 65535 })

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
    path: '/api/lights/houses/{building}',
    operationId: 'switchHouse',
    summary: 'Switch one building’s lights on or off',
    description:
      'The building is one with lights in the village layout, by its id.',
    params: { building: BuildingId },
    body: LightsSwitch,
    responses: {
      200: json('Switched', LightsStatus),
      400: badRequest,
      404: notFound,
    },
  },
  {
    method: 'post',
    path: '/api/lights/find/{building}',
    operationId: 'findHouse',
    summary: 'Flash one house for 3 s',
    description:
      'The house blinks white, whether or not it is on, then goes back to how it was.',
    params: { building: BuildingId },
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
    summary: 'The lights board',
    responses: { 200: json('Settings', LightsSettings) },
  },
  {
    method: 'put',
    path: '/api/lights/settings',
    operationId: 'setLightsSettings',
    summary: 'Save the lights board',
    description:
      'Takes effect at once and is kept across restarts. The board’s segments are set up again.',
    body: LightsConfig,
    responses: { 200: json('Saved', LightsSettings), 400: badRequest },
  },
])
