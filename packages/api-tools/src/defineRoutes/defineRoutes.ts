import type { ApiRoute } from '../types'

/**
 * Declare routes, keeping their literal types so a client built from the route table knows each operation's
 * parameters, body and responses.
 * @param routes The routes.
 * @returns The same routes.
 */
export default function defineRoutes<const Routes extends readonly ApiRoute[]>(
  routes: Routes
): Routes {
  return routes
}
