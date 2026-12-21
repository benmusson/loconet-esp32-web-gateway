/* SPDX-License-Identifier: GPL-3.0-or-later */
export type JsonValue =
  null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue }

export interface SchemaObject {
  $ref?: string
  type?: string | string[]
  description?: string
  format?: string
  properties?: Record<string, SchemaObject>
  required?: string[]
  patternProperties?: Record<string, SchemaObject>
  additionalProperties?: boolean | SchemaObject
  items?: SchemaObject
  anyOf?: SchemaObject[]
  oneOf?: SchemaObject[]
  allOf?: SchemaObject[]
  const?: JsonValue
  enum?: JsonValue[]
  default?: JsonValue
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  minItems?: number
  maxItems?: number
  pattern?: string
}

export interface MediaObject {
  schema?: SchemaObject
}

export interface ParameterObject {
  name: string
  in: string
  required?: boolean
  description?: string
  schema?: SchemaObject
}

export interface ResponseObject {
  description: string
  content?: Record<string, MediaObject>
}

export interface OperationObject {
  tags?: string[]
  summary?: string
  description?: string
  operationId?: string
  parameters?: ParameterObject[]
  requestBody?: { required?: boolean; content: Record<string, MediaObject> }
  responses: Record<string, ResponseObject>
}

export interface OpenApiDocument {
  openapi: string
  info: {
    title: string
    version: string
    summary?: string
    description?: string
  }
  tags?: { name: string; description?: string }[]
  paths: Record<string, Record<string, OperationObject>>
  components?: { schemas?: Record<string, SchemaObject> }
}
