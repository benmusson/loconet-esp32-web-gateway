/* SPDX-License-Identifier: GPL-3.0-or-later */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { TrainConfig } from '@loconet-web-gateway/api'
import type { TSchema } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'

const folder = fileURLToPath(
  new URL('../../../../firmware/test/vectors/', import.meta.url)
)

/**
 * A vector file the firmware's host tests replay too.
 * @param name The file's name in firmware/test/vectors.
 */
export const vectors = <T>(name: string): T =>
  JSON.parse(readFileSync(`${folder}${name}`, 'utf8')) as T

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * @p patch merged into @p base, objects member by member and anything else replaced, as the C runner merges them.
 * @param base The value to start from.
 * @param patch What a vector changes.
 */
export function merged<T>(base: T, patch: unknown): T {
  if (!isObject(base) || !isObject(patch)) return structuredClone(patch) as T
  const out: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(patch)) {
    out[key] = key in out ? merged(out[key], value) : structuredClone(value)
  }
  return out as T
}

/**
 * The schema's defaults with a vector's changes merged in.
 * @param schema The schema.
 * @param patch The changes, if any.
 */
export const patched = <T>(schema: TSchema, patch: unknown = {}): T =>
  merged(Value.Create(schema) as T, patch)

/**
 * A train configuration from a vector.
 * @param patch The changes to the defaults.
 */
export const trainConfig = (patch: unknown) =>
  patched<TrainConfig>(TrainConfig, patch)
