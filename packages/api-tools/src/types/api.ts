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
}
