/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineRoutes } from '@loconet-web-gateway/api-tools'

import { VillageConfig, VillageSettings } from '../schemas'
import { badRequest, json } from './responses'

export const villageRoutes = defineRoutes('village', [
  {
    method: 'get',
    path: '/api/village',
    operationId: 'getVillage',
    summary:
      'The village layout: where each building stands and which have lights',
    responses: { 200: json('Village', VillageSettings) },
  },
  {
    method: 'put',
    path: '/api/village',
    operationId: 'setVillage',
    summary: 'Save the village layout',
    description:
      'Takes effect at once and is kept across restarts. Buildings keep their light switches by id; the board’s segments are set up again. Checked against the lights board while it is connected.',
    body: VillageConfig,
    responses: { 200: json('Saved', VillageSettings), 400: badRequest },
  },
])
