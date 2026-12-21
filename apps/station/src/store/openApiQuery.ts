/* SPDX-License-Identifier: GPL-3.0-or-later */
import { request } from '@loconet-web-gateway/common'
import { queryOptions } from '@tanstack/react-query'

import type { OpenApiDocument } from '../types/openApi'

/** The gateway's OpenAPI document, fetched once a visit. */
export const openApiQuery = queryOptions({
  queryKey: ['openapi'],
  queryFn: () => request<OpenApiDocument>('GET', '/openapi.json'),
  staleTime: Number.POSITIVE_INFINITY,
})
