import { componentSchemas } from '@esp32-web/api-tools'
import { api } from '@loconet-gateway/api'
import { Ajv } from 'ajv'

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
  const ajv = new Ajv({ allErrors: true, strict: false })
  ajv.addSchema({ $id: 'api', components: { schemas: componentSchemas(api) } })
  const failures: string[] = []
  let matched = 0
  for (const [name, examples] of Object.entries(fixtures)) {
    const validate = ajv.getSchema(`api#/components/schemas/${name}`)
    if (!validate) {
      failures.push(`${name}: no component schema with this name`)
      continue
    }
    for (const example of examples) {
      if (validate(example)) {
        matched++
        continue
      }
      failures.push(
        `${name}: ${ajv.errorsText(validate.errors)}\n${JSON.stringify(example)}`
      )
    }
  }
  return { matched, failures }
}
