import type { TrainConfig } from '@loconet-gateway/api'

import {
  FUNCTION_COUNT,
  type TrainDriveRequest,
  ZONE_LIMIT,
} from './core/index.ts'

const TRAIN_FUNCTION_LIMIT = 8
const MAX_SPEED = 126
const FUNCTION_NUMBER = /^([0-9]|1[0-9]|2[0-8])$/

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isSpeed = (value: unknown) =>
  Number.isInteger(value) &&
  (value as number) >= 0 &&
  (value as number) <= MAX_SPEED

/**
 * Whether a body is a drive request the schema allows.
 * @param body The request body.
 */
export function isDriveRequest(body: unknown): body is TrainDriveRequest {
  if (!isObject(body)) return false
  if (body.speed !== undefined && !isSpeed(body.speed)) return false
  if (
    body.direction !== undefined &&
    body.direction !== 'forward' &&
    body.direction !== 'reverse'
  ) {
    return false
  }
  if (body.functions === undefined) return true
  if (!isObject(body.functions)) return false
  return Object.entries(body.functions).every(
    ([number, on]) =>
      FUNCTION_NUMBER.test(number) &&
      Number(number) < FUNCTION_COUNT &&
      typeof on === 'boolean'
  )
}

/**
 * Whether a body has the shape of train settings: the parts the simulator reads.
 * @param body The request body.
 */
export function isConfigShape(body: unknown): body is TrainConfig {
  return (
    isObject(body) &&
    Array.isArray(body.zones) &&
    body.zones.every(isObject) &&
    Array.isArray(body.functions) &&
    isObject(body.timetable) &&
    isObject(body.hours) &&
    Number.isInteger(body.address) &&
    isSpeed(body.speed_limit)
  )
}

/**
 * Whether settings are consistent, as the gateway checks them: zone and function counts, a dwell
 * range that isn't backwards and a sensor per zone.
 * @param config The settings.
 */
export function isConfigValid(config: TrainConfig): boolean {
  const sensors = config.zones.map((zone) => zone.sensor)
  return (
    config.zones.length >= 1 &&
    config.zones.length <= ZONE_LIMIT &&
    config.functions.length <= TRAIN_FUNCTION_LIMIT &&
    config.timetable.dwell_min_s <= config.timetable.dwell_max_s &&
    new Set(sensors).size === sensors.length
  )
}
