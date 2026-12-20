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
  /** The longest JSON body the C route reads, in bytes. By default, twice the longest compact body the schema allows, and at least 256. */
  bodyLimit?: number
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
}
