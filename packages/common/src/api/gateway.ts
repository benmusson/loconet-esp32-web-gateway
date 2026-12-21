/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { api, Power } from '@loconet-web-gateway/api'
import { operations } from '@loconet-web-gateway/api/operations'
import { createClient } from '@loconet-web-gateway/api-tools'

import request from './request'

export type PowerCommand = Exclude<Power['state'], 'unknown'>

/**
 * The gateway's HTTP API: one function per operation, named by its operationId and typed from the route table.
 * Writes return once queued; their effect arrives as events.
 */
export const gateway = createClient<typeof api>(operations, request)

export const crashDumpUrl = '/api/system/crash-dump'
