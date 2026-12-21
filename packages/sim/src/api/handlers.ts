/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { api } from '@loconet-web-gateway/api'
import type { OperationArguments } from '@loconet-web-gateway/api-tools'

import type { Reply } from './reply.ts'

type HttpRoute = Exclude<(typeof api.routes)[number], { websocket: true }>

/**
 * A handler for each HTTP operation of the API, named by its operationId and called like the
 * firmware's: with the path parameters in path order, then the body, all checked against the API.
 */
export type Handlers = {
  [Route in HttpRoute as Route['operationId']]: (
    ...args: OperationArguments<Route>
  ) => Reply
}
