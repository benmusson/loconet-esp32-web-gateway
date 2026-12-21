/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { ApiDefinition, ApiRoute } from '../../types'
import { isJsonContent } from '../jsonContent'

/**
 * The routes a generated client calls: JSON requests, not WebSockets or raw uploads.
 * @param api The API definition.
 * @returns The routes, in definition order.
 */
export default function clientRoutes(api: ApiDefinition): ApiRoute[] {
  return api.routes.filter(
    (route) => !route.websocket && isJsonContent(route.bodyContentType)
  )
}
