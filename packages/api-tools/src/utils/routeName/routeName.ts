import type { ApiRoute } from '../../types'

/**
 * How errors name a route.
 * @param route The route.
 * @returns Such as `GET /api/slots/{slot}`.
 */
export default function routeName(route: ApiRoute): string {
  return `${route.method.toUpperCase()} ${route.path}`
}
