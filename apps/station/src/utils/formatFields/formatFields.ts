/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Packet } from '@loconet-web-gateway/api'

import fieldEntries from '../fieldEntries'

/**
 * Decoded packet fields as `name=value` pairs separated by spaces.
 * @param fields The packet's decoded fields.
 */
export default function formatFields(fields: Packet['fields']): string {
  return fieldEntries(fields)
    .map(([name, text]) => `${name}=${text}`)
    .join(' ')
}
