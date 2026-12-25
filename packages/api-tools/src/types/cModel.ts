/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { JsonObject } from './json'

export type CIntegerType =
  'uint8_t' | 'uint16_t' | 'uint32_t' | 'int32_t' | 'int64_t'

export type CValue =
  | { kind: 'bool' }
  | {
      kind: 'integer'
      type: CIntegerType
      minimum?: number
      maximum?: number
    }
  | { kind: 'text'; minLength: number; maxLength: number; pattern?: string }
  | { kind: 'textPointer' }
  | { kind: 'enum'; enum: CEnum }
  | { kind: 'object'; struct: CStruct }
  | { kind: 'literal'; value: string }
  | { kind: 'true' }
  | { kind: 'flags'; minimum: number; maximum: number }
  | { kind: 'json' }
  | { kind: 'list'; list: CList }

export interface CArray {
  minItems: number
  maxItems: number
  /** False when the array always has maxItems items, so it needs no count. */
  counted: boolean
}

export interface CField {
  /** The JSON property. */
  name: string
  /** The struct member. */
  member: string
  value: CValue
  optional: boolean
  /** For an array, its items may be null. */
  nullable: boolean
  /** Lenient decoding keeps the default when the field is missing. */
  defaulted: boolean
  array?: CArray
  description?: string
}

export interface CUsage {
  encode: boolean
  decode: boolean
}

export interface CStruct extends CUsage {
  kind: 'struct'
  /** PascalCase, without the `Api` prefix. */
  id: string
  fields: CField[]
  description?: string
  /** The defaults the schema gives, by property. */
  defaults?: JsonObject
  /** Every required field has a default. */
  complete: boolean
  /** The frozen order a packed saved form keeps the values in, from the schema's `packed`. */
  packed?: string[]
}

export interface CEnum {
  kind: 'enum'
  id: string
  values: string[]
  description?: string
}

/** An array with no maxItems, encoded from an iterator. */
export interface CList extends CUsage {
  kind: 'list'
  id: string
  item: CStruct
}

/** Objects told apart by a string property, such as an event's `type`. */
export interface CUnion extends CUsage {
  kind: 'union'
  id: string
  tag: string
  members: { value: string; struct: CStruct }[]
  description?: string
}

export type CNamed = CStruct | CEnum | CList | CUnion

/** The C types for an API, each after the types it uses. */
export interface CModel {
  types: CNamed[]
  /** The API's limits, by name. */
  limits?: Readonly<Record<string, number>>
}

/** An integer path parameter. */
export interface CParam {
  name: string
  type: CIntegerType
  minimum: number
  maximum: number
}

/** A success reply a route sends, and the C function that sends it. */
export interface CReply {
  status: number
  /** Such as `202 Accepted`. */
  statusLine: string
  /** The reply function, such as `api_set_power_accepted`. */
  function: string
  /** The JSON body; none for an empty reply. */
  body?: CStruct | CList | CUnion
}

export interface CRoute {
  operationId: string
  method: string
  path: string
  summary: string
  websocket: boolean
  /** The handler the application writes, such as `api_set_power`. */
  handler: string
  params: CParam[]
  body?: CStruct
  /** The longest body read, in bytes. */
  bodyLimit: number
  replies: CReply[]
}

/** The C error body, `ApiErrorBody`, and where its code and message sit in it. */
export interface CErrors {
  body: CStruct
  code: CEnum
  /** The member path to the code, such as `error.code`. */
  codeMember: string
  /** The member path to the message. */
  messageMember: string
  /** The HTTP status of each code. */
  statuses: Readonly<Record<string, number>>
}

/** The C types and routes for an API. */
export interface CApi extends CModel {
  routes: CRoute[]
  errors: CErrors
}
