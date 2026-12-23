/* SPDX-License-Identifier: GPL-3.0-or-later */
import { queryOptions } from '@tanstack/react-query'

import gatewayQuery from './gatewayQuery'

const VILLAGE_FRESH_MS = 60_000

/** The train settings and whether they were ever saved. */
export const trainSettingsQuery = gatewayQuery('getTrainSettings')

/** Learning the track: how far it has got and what the measured lap recorded. */
export const trainLearnQuery = gatewayQuery('getTrainLearn')

/** The village lights board and whether it was ever saved. */
export const lightsSettingsQuery = gatewayQuery('getLightsSettings')

/** The village layout: each building, where it stands and its lights, and whether it was ever saved. */
export const villageQuery = queryOptions({
  ...gatewayQuery('getVillage'),
  staleTime: VILLAGE_FRESH_MS,
})

/** The gateway's clock and time zone. */
export const timeQuery = gatewayQuery('getTime')

/** The gateway's Wi-Fi settings. */
export const networkQuery = gatewayQuery('getNetwork')

/** The gateway's recent log lines, fetched when asked for. */
export const logQuery = queryOptions({
  ...gatewayQuery('getLog'),
  enabled: false,
})
