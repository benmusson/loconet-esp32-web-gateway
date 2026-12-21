/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Static, TSchema } from '@sinclair/typebox'

import type { ApiDefinition, ApiRoute } from './api'

type SuccessStatus = 200 | 201 | 202 | 203 | 204

type PathNames<Path extends string> =
  Path extends `${string}{${infer Name}}${infer Rest}`
    ? [Name, ...PathNames<Rest>]
    : []

type ParamValues<
  Names extends string[],
  Params extends Readonly<Record<string, TSchema>>,
> = { [Index in keyof Names]: Static<Params[Names[Index] & keyof Params]> }

type ParamArguments<Route extends ApiRoute> = Route extends {
  params: infer Params extends Readonly<Record<string, TSchema>>
}
  ? ParamValues<PathNames<Route['path']>, Params>
  : []

type BodyArguments<Route extends ApiRoute> = Route extends {
  body: infer Body extends TSchema
}
  ? [body: Static<Body>]
  : []

type ResponseBody<Response> = Response extends {
  schema: infer Schema extends TSchema
}
  ? Static<Schema>
  : undefined

type Success<Route extends ApiRoute> = {
  [Status in keyof Route['responses'] & SuccessStatus]: ResponseBody<
    Route['responses'][Status]
  >
}[keyof Route['responses'] & SuccessStatus]

/** The arguments of an operation: its path parameters in path order, then its body. */
export type OperationArguments<Route extends ApiRoute> = [
  ...ParamArguments<Route>,
  ...BodyArguments<Route>,
]

/** What an operation resolves to: the body of any of its success responses. */
export type OperationResult<Route extends ApiRoute> = Success<Route>

/** The routes a client can call: JSON requests, not WebSockets or raw uploads. */
export type ClientRoute<Route extends ApiRoute> = Route extends {
  websocket: true
}
  ? never
  : Route extends { bodyContentType: string }
    ? never
    : Route

/** A typed client for an API: one function per operation, named by its operationId. */
export type ApiClient<Api extends ApiDefinition> = {
  [Route in ClientRoute<Api['routes'][number]> as Route['operationId']]: (
    ...args: OperationArguments<Route>
  ) => Promise<OperationResult<Route>>
}

/** Where an operation is sent. */
export interface Operation {
  method: string
  path: string
}

/** Sends one request and resolves to the response body. */
export type ClientSend = (
  method: string,
  path: string,
  body?: unknown
) => Promise<unknown>
