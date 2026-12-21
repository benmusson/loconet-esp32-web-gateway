/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Packet } from '@loconet-web-gateway/api'

/**
 * Decoded packet fields as name and text pairs; nested values are written as JSON.
 * @param fields The packet's decoded fields.
 */
export default function fieldEntries(
  fields: Packet['fields']
): [name: string, text: string][] {
  return Object.entries(fields).map(([name, value]) => [
    name,
    value !== null && typeof value === 'object'
      ? JSON.stringify(value)
      : String(value),
  ])
}
