/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Static, TSchema } from '@sinclair/typebox'

/**
 * A copy of a schema with a default, which the firmware also uses when stored settings lack the value.
 * @param schema The schema.
 * @param value The default.
 * @returns The schema with `default` set.
 */
export default function withDefault<T extends TSchema>(
  schema: T,
  value: Static<T>
): T {
  return { ...schema, default: value }
}
