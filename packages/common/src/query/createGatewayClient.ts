/* SPDX-License-Identifier: GPL-3.0-or-later */
import { QueryClient } from '@tanstack/react-query'

const FRESH_MS = 10_000

/**
 * The query client for an app talking to the gateway: answers stay fresh for 10 seconds, failed
 * reads are tried once more, and reads refetch when the page comes back into focus or online.
 */
export default function createGatewayClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: FRESH_MS, retry: 1 },
      mutations: { retry: 0 },
    },
  })
}
