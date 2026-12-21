/* SPDX-License-Identifier: GPL-3.0-or-later */

import { type ApiRoute, componentSchemas } from '@esp32-web/api-tools'
import { api } from '@loconet-gateway/api'
import { Ajv } from 'ajv'

const responseName = (route: ApiRoute, status: number) =>
  (route.responses[status]?.schema?.$id as string | undefined) ??
  `${route.operationId}${status}`

const responseSchemas = api.routes.flatMap((route) =>
  Object.entries(route.responses).flatMap(([status, response]) =>
    response.schema && !response.schema.$id
      ? [{ ...response.schema, $id: responseName(route, Number(status)) }]
      : []
  )
)

const ajv = new Ajv({ allErrors: true, strict: false })
ajv.addSchema({
  $id: 'api',
  components: {
    schemas: componentSchemas({
      ...api,
      schemas: [...api.schemas, ...responseSchemas],
    }),
  },
})

/**
 * The validation errors of a value against a named API schema, or null when it matches.
 * @param name The schema's `$id`, such as TrainStatus.
 * @param value The value to check.
 */
export function schemaErrors(name: string, value: unknown): string | null {
  const validate = ajv.getSchema(`api#/components/schemas/${name}`)
  if (!validate) return `${name}: no such schema`
  return validate(value)
    ? null
    : `${name}: ${ajv.errorsText(validate.errors)} in ${JSON.stringify(value)}`
}

/**
 * The validation errors of a route's response body, or null when it matches what the API declares.
 * @param route The route.
 * @param status The response status.
 * @param body The parsed body, or undefined when empty.
 */
export function responseErrors(
  route: ApiRoute,
  status: number,
  body: unknown
): string | null {
  const response = route.responses[status]
  if (!response) return `${route.operationId}: undeclared status ${status}`
  if (!response.schema) {
    return body === undefined ? null : `${route.operationId}: unexpected body`
  }
  if (response.contentType && response.contentType !== 'application/json') {
    return typeof body === 'string' ? null : `${route.operationId}: not text`
  }
  return schemaErrors(responseName(route, status), body)
}
