/* SPDX-License-Identifier: GPL-3.0-or-later */
import { queryOptions } from '@tanstack/react-query'

import { gateway } from '../api'

const VILLAGE_FRESH_MS = 60_000

/** The cache keys of what the apps fetch from the gateway, all under `gateway`. */
export const gatewayKeys = {
  all: ['gateway'] as const,
  trainSettings: ['gateway', 'train', 'settings'] as const,
  trainLearn: ['gateway', 'train', 'learn'] as const,
  lightsSettings: ['gateway', 'lights', 'settings'] as const,
  village: ['gateway', 'village'] as const,
  time: ['gateway', 'time'] as const,
  network: ['gateway', 'network'] as const,
  log: ['gateway', 'log'] as const,
}

/** The train settings and whether they were ever saved. */
export const trainSettingsQuery = queryOptions({
  queryKey: gatewayKeys.trainSettings,
  queryFn: () => gateway.getTrainSettings(),
})

/** Learning the track: how far it has got and what the measured lap recorded. */
export const trainLearnQuery = queryOptions({
  queryKey: gatewayKeys.trainLearn,
  queryFn: () => gateway.getTrainLearn(),
})

/** The village lights board and whether it was ever saved. */
export const lightsSettingsQuery = queryOptions({
  queryKey: gatewayKeys.lightsSettings,
  queryFn: () => gateway.getLightsSettings(),
})

/** The village layout: each building, where it stands and its lights, and whether it was ever saved. */
export const villageQuery = queryOptions({
  queryKey: gatewayKeys.village,
  queryFn: () => gateway.getVillage(),
  staleTime: VILLAGE_FRESH_MS,
})

/** The gateway's clock and time zone. */
export const timeQuery = queryOptions({
  queryKey: gatewayKeys.time,
  queryFn: () => gateway.getTime(),
})

/** The gateway's Wi-Fi settings. */
export const networkQuery = queryOptions({
  queryKey: gatewayKeys.network,
  queryFn: () => gateway.getNetwork(),
})

/** The gateway's recent log lines, fetched when asked for. */
export const logQuery = queryOptions({
  queryKey: gatewayKeys.log,
  queryFn: () => gateway.getLog(),
  enabled: false,
})
