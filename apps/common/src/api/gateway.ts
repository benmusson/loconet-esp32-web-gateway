import { createClient } from '@esp32-web/api-tools'
import type { api, Power } from '@loconet-gateway/api'
import { operations } from '@loconet-gateway/api/operations'

import type { OpenApiDocument } from '../types/openApi'
import request from './request'

export type PowerCommand = Exclude<Power['state'], 'unknown'>

/**
 * The gateway's HTTP API: one function per operation, named by its operationId and typed from the route table.
 * Writes return once queued; their effect arrives as events.
 */
export const gateway = {
  ...createClient<typeof api>(operations, request),
  getOpenApi: () => request<OpenApiDocument>('GET', '/openapi.json'),
}

export const crashDumpUrl = '/api/system/crash-dump'
