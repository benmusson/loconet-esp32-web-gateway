/* SPDX-License-Identifier: GPL-3.0-or-later */
import { operations } from '@loconet-web-gateway/api/operations'
import { queryOptions } from '@tanstack/react-query'

import { gateway } from '../api'

type Gateway = typeof gateway

/** An operation that reads without path parameters or a body, such as `getTrainSettings`. */
export type GatewayRead = {
  [Id in keyof Gateway]: Gateway[Id] extends () => Promise<unknown> ? Id : never
}[keyof Gateway]

/** What a read resolves to. */
export type GatewayReadData<Id extends GatewayRead> = Awaited<
  ReturnType<Gateway[Id]>
>

/** The cache key every query from the gateway sits under. */
export const GATEWAY_KEY = ['gateway'] as const

/**
 * The cache key of a read, taken from its path: `getTrainSettings` at `/api/train/settings` is
 * `['gateway', 'train', 'settings']`.
 * @param operationId The read.
 */
export function gatewayKey(operationId: GatewayRead): readonly string[] {
  const path = operations[operationId].path.split('/').slice(2)
  return [...GATEWAY_KEY, ...path]
}

/**
 * Query options for one of the gateway's reads, keyed by its path in the route table.
 * @param operationId The read, such as `getTrainSettings`.
 */
export default function gatewayQuery<Id extends GatewayRead>(operationId: Id) {
  return queryOptions<
    GatewayReadData<Id>,
    Error,
    GatewayReadData<Id>,
    readonly string[]
  >({
    queryKey: gatewayKey(operationId),
    queryFn: () => gateway[operationId]() as Promise<GatewayReadData<Id>>,
  })
}
