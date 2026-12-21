/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Ajv } from 'ajv'

import type { ApiDefinition } from '../types'
import componentSchemas from '../utils/componentSchemas'

/** The validation errors of a value against a named schema, or null when it matches. */
export type SchemaCheck = (name: string, value: unknown) => string | null

/**
 * Check values against an API's named schemas with Ajv, for tests and contract checks.
 * @param api The API definition.
 * @returns A check that names the schema in each problem, and says when no schema has the name.
 * @throws From the check, when a schema does not compile.
 */
export default function schemaChecker(api: ApiDefinition): SchemaCheck {
  const ajv = new Ajv({ allErrors: true, strict: false })
  ajv.addSchema({ $id: 'api', components: { schemas: componentSchemas(api) } })
  return (name, value) => {
    const validate = ajv.getSchema(`api#/components/schemas/${name}`)
    if (!validate) return `${name}: no such schema`
    return validate(value)
      ? null
      : `${name}: ${ajv.errorsText(validate.errors)}`
  }
}
