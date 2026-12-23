/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ProxyOptions } from 'vite'

/**
 * Sends the dev server's API, events and OpenAPI requests on to a gateway, the one in GATEWAY or loconet-gw.local.
 * @returns The dev server's proxy table.
 */
export default function gatewayProxy(): Record<string, ProxyOptions> {
  const gateway = process.env.GATEWAY ?? 'http://loconet-gw.local'
  return {
    '/api/events': { target: gateway.replace(/^http/, 'ws'), ws: true },
    '/api': { target: gateway, changeOrigin: true },
    '/openapi.json': { target: gateway, changeOrigin: true },
  }
}
