/* SPDX-License-Identifier: GPL-3.0-or-later */
import { rules } from '@loconet-web-gateway/api/rules'

import type { Range } from '../../../../utils/configLimits'

const {
  LightsDusk,
  LightsHouseParty,
  LightsLocation,
  LightsNightLife,
  LightsOut,
} = rules

function range(schema: { minimum?: number; maximum?: number }): Range {
  return { min: schema.minimum ?? 0, max: schema.maximum ?? 0 }
}

/** The ranges of the moments' number settings and the village's location, read from the API schema. */
const momentRanges = {
  beforeSunset: range(LightsDusk.properties.before_sunset_min),
  duskGap: range(LightsDusk.properties.gap_s),
  lightsOutGap: range(LightsOut.properties.gap_s),
  nightEvery: range(LightsNightLife.properties.every_min),
  nightStay: range(LightsNightLife.properties.stay_min),
  partyEvery: range(LightsHouseParty.properties.every_min),
  partyLength: range(LightsHouseParty.properties.party_min),
  latitude: range(LightsLocation.properties.latitude),
  longitude: range(LightsLocation.properties.longitude),
} satisfies Record<string, Range>

export default momentRanges
