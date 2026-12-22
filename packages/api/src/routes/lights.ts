/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'
import { Type } from '@sinclair/typebox'

import {
  LightsConfig,
  LightsController,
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
    path: '/api/lights/buildings/{building}',
    operationId: 'switchBuilding',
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
    operationId: 'findBuilding',
    summary: 'Flash one building’s lights for 3 s',
    description:
      'The building’s lights blink white, whether or not they are on, then go back to how they were.',
    params: { building: BuildingId },
    responses: {
      202: json('Flashing', LightsStatus),
      400: badRequest,
      404: notFound,
      409: conflict,
    },
  },
  {
    method: 'post',
    path: '/api/lights/party/{building}',
    operationId: 'startHouseParty',
    summary: 'Start a house party in one building',
    description:
      'The building plays a colourful effect for the house party’s length, lit even if it was dark, then goes back to how it was. Works with the house party disabled.',
    params: { building: BuildingId },
    responses: {
      202: json('Partying', LightsStatus),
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
    path: '/api/lights/discover',
    operationId: 'discoverLights',
    summary: 'The WLED controllers on the network',
    description:
      'Asks the network for WLED controllers over mDNS (_wled._tcp) and waits up to 2 s for answers. At most 8.',
    responses: {
      200: json('Controllers', Type.Array(LightsController, { maxItems: 8 })),
    },
  },
  {
    method: 'get',
    path: '/api/lights/settings',
    operationId: 'getLightsSettings',
    summary: 'The lights board, the village’s location and the moments',
    responses: { 200: json('Settings', LightsSettings) },
  },
  {
    method: 'put',
    path: '/api/lights/settings',
    operationId: 'setLightsSettings',
    summary: 'Save the lights board, the village’s location and the moments',
    description:
      'Takes effect at once and is kept across restarts. The board’s segments are set up again.',
    body: LightsConfig,
    responses: { 200: json('Saved', LightsSettings), 400: badRequest },
  },
])
