import type { ApiDefinition, ApiRoute } from '../../types'

/**
 * The routes a generated client calls: JSON requests, not WebSockets or raw uploads.
 * @param api The API definition.
 * @returns The routes, in definition order.
 */
export default function clientRoutes(api: ApiDefinition): ApiRoute[] {
  return api.routes.filter(
    (route) =>
      !route.websocket &&
      (route.bodyContentType === undefined ||
        route.bodyContentType === 'application/json')
  )
}
