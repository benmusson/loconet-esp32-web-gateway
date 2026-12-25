/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { LightsLocation } from '@loconet-web-gateway/api'
import { rules } from '@loconet-web-gateway/api/rules'

/** A town as Open-Meteo's geocoding search returns it. */
export interface Town {
  id: number
  name: string
  latitude: number
  longitude: number
  admin1?: string
  country?: string
}

const NAME_LENGTH = rules.LightsLocation.properties.name.maxLength ?? 0
const HUNDREDTHS = 100

/**
 * A town's name with its region and country, such as `Rochester, New York, United States`.
 * @param town The town.
 */
export const townName = (town: Town) =>
  [town.name, town.admin1, town.country]
    .filter((part): part is string => Boolean(part))
    .filter((part, index) => index === 0 || part !== town.name)
    .join(', ')

/**
 * The village's location at a town, in hundredths of a degree, with the name cut to fit.
 * @param town The town.
 */
export default function townLocation(town: Town): LightsLocation {
  return {
    name: townName(town).slice(0, NAME_LENGTH),
    latitude: Math.round(town.latitude * HUNDREDTHS),
    longitude: Math.round(town.longitude * HUNDREDTHS),
  }
}
