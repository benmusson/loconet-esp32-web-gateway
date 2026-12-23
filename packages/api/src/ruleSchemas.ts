/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  LightsConfig,
  LightsDusk,
  LightsHouseParty,
  LightsLocation,
  LightsNightLife,
  LightsOut,
  NetworkUpdate,
  TimeSettings,
  TrainConfig,
  TrainFunction,
  TrainLoco,
  TrainTimetable,
  TrainZone,
  VillageBuilding,
  VillageConfig,
  VillageLights,
} from './schemas'

/** The schemas the web apps check values against or read limits from, compiled into generated/ts/rules.ts. */
export const checkedSchemas = {
  TrainConfig,
  TrainZone,
  TrainTimetable,
  TrainLoco,
  TrainFunction,
  LightsConfig,
  LightsDusk,
  LightsOut,
  LightsNightLife,
  LightsHouseParty,
  LightsLocation,
  VillageConfig,
  VillageBuilding,
  VillageLights,
  TimeSettings,
  NetworkUpdate,
}

/** The schemas the web apps start new values from, their defaults worked out into generated/ts/rules.ts. */
export const createdSchemas = { LightsConfig, VillageLights }
