/* SPDX-License-Identifier: GPL-3.0-or-later */

import { api } from '@loconet-web-gateway/api'
import schemaChecker from '@loconet-web-gateway/api-tools/schemaChecker'

/** Example values by the name of the API schema they should match, as the contract_fixtures host test prints them. */
export type Fixtures = Record<string, unknown[]>

/**
 * Check each fixture against its API schema.
 * @param fixtures The fixtures.
 * @returns How many match, and a problem for each that doesn't or that names no schema.
 */
export default function checkContract(fixtures: Fixtures): {
  matched: number
  failures: string[]
} {
  const check = schemaChecker(api)
  const failures: string[] = []
  let matched = 0
  for (const [name, examples] of Object.entries(fixtures)) {
    for (const example of examples) {
      const problem = check(name, example)
      if (problem) failures.push(`${problem}\n${JSON.stringify(example)}`)
      else matched++
    }
  }
  return { matched, failures }
}
