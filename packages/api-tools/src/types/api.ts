/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TSchema } from '@sinclair/typebox'

export type HttpMethod = 'get' | 'put' | 'post' | 'patch' | 'delete'

export interface ApiResponse {
  description: string
  schema?: TSchema
  contentType?: string
}

export interface ApiRoute {
  method: HttpMethod
  path: string
  operationId: string
  tag: string
  summary: string
  description?: string
  params?: Readonly<Record<string, TSchema>>
  body?: TSchema
  bodyContentType?: string
  responses: Readonly<Record<number, ApiResponse>>
  websocket?: boolean
}

export interface ApiTag {
  name: string
  description: string
}

/** The error body every failing operation sends, and the HTTP status of each of its codes. */
export interface ApiErrors {
  /** An object holding one string enum, the code, and one string, the message, at any depth. */
  body: TSchema
  /** The HTTP status of each code. */
  statuses: Readonly<Record<string, number>>
}

export interface ApiDefinition {
  title: string
  version: string
  summary: string
  description: string
  license: string
  tags: readonly ApiTag[]
  schemas: readonly TSchema[]
  routes: readonly ApiRoute[]
  /** Whole-number limits the firmware shares, such as LIGHTS_HOUSE_LIMIT, each a `#define API_<name>` in C. */
  limits?: Readonly<Record<string, number>>
  errors: ApiErrors
}
